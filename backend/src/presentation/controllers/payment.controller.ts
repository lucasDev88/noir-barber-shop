import type { Request, Response, NextFunction } from 'express';
import type { PaymentUseCases, CreatePaymentDTO, ProcessPaymentDTO, RefundPaymentDTO } from '@application/use-cases/payment.use-cases';
import { PaymentStatus } from '@domain/entities/payment.entity';
import { z } from 'zod';
import Stripe from 'stripe';
import crypto from 'crypto';

const createPaymentSchema = z.object({
  appointmentId: z.string().uuid(),
  amount: z.number().int().positive(),
  provider: z.string().min(1),
  providerId: z.string().optional(),
});

const processPaymentSchema = z.object({
  providerId: z.string().min(1),
  success: z.boolean(),
});

const refundPaymentSchema = z.object({});

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export class PaymentController {
  constructor(private readonly paymentUseCases: PaymentUseCases) {}

  async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data = createPaymentSchema.parse(req.body);
      const dto: CreatePaymentDTO = {
        ...data,
        userId: user.id,
      };
      const payment = await this.paymentUseCases.create(dto);
      res.status(201).json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      // Users can only see their own payments, admins can see all
      const isAdmin = user.role === 'ADMIN';
      const userIdParam = req.query.userId;
      const resolvedUserIdParam = Array.isArray(userIdParam) ? userIdParam[0] : userIdParam;
      const targetUserId = isAdmin && resolvedUserIdParam
        ? (resolvedUserIdParam as string)
        : user.id;

      const payments = await this.paymentUseCases.findByUserId({
        requesterId: user.id,
        requesterRole: user.role,
        targetUserId: targetUserId !== user.id ? targetUserId : undefined,
      });
      res.json(payments.map(p => p.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async findById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const payment = await this.paymentUseCases.findById(id);
      if (!payment) {
        return res.status(404).json({ error: 'Payment not found' });
      }

      // Authorization: user can only see their own payment unless admin
      const isAdmin = user.role === 'ADMIN';
      if (!isAdmin && payment.userId !== user.id) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      res.json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findByAppointmentId(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { appointmentId } = req.params;
      const payment = await this.paymentUseCases.findByAppointmentId(appointmentId);
      if (!payment) {
        return res.status(404).json({ error: 'Payment not found for this appointment' });
      }

      // Authorization: user can only see their own appointment's payment unless admin
      const isAdmin = user.role === 'ADMIN';
      if (!isAdmin && payment.userId !== user.id) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      res.json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async findByStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      // Admin only
      if (user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      const statusParam = req.query.status;
      const statusValue = Array.isArray(statusParam) ? statusParam[0] : statusParam;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-assignment
      if (!statusValue || !Object.values(PaymentStatus).includes(statusValue as PaymentStatus)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-assignment
      const payments = await this.paymentUseCases.findByStatus(statusValue as PaymentStatus, user.role);
      res.json(payments.map(p => p.toPersistence()));
    } catch (error) {
      next(error);
    }
  }

  async processPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const data = processPaymentSchema.parse(req.body);

      const dto: ProcessPaymentDTO & { requesterRole?: string } = {
        paymentId: id,
        providerId: data.providerId,
        success: data.success,
        requesterId: user.id,
        requesterRole: user.role,
      };

      const payment = await this.paymentUseCases.processPayment(dto);
      res.json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  async refundPayment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      refundPaymentSchema.parse(req.body); // Validate empty body

      const dto: RefundPaymentDTO = {
        paymentId: id,
        requesterId: user.id,
        requesterRole: user.role,
      };

      const payment = await this.paymentUseCases.refundPayment(dto);
      res.json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  // Allowlist of supported payment providers for webhook
  private readonly ALLOWED_WEBHOOK_PROVIDERS = ['stripe', 'mercado_pago'] as const;

  async webhook(req: Request, res: Response, next: NextFunction) {
    try {
      // Webhook endpoint - typically called by payment provider
      // Verify webhook signature before processing
      const providerHeader = req.headers['x-payment-provider'] as string;
      const provider = (providerHeader || 'stripe').toLowerCase();

      // Validate provider against allowlist
      if (!this.ALLOWED_WEBHOOK_PROVIDERS.includes(provider as typeof this.ALLOWED_WEBHOOK_PROVIDERS[number])) {
        return res.status(400).json({ error: `Unsupported payment provider: ${provider}` });
      }

      const signature = req.headers['stripe-signature'] as string || req.headers['x-mercado-pago-signature'] as string;

      // Verify signature based on provider
      if (!this.verifyWebhookSignature(provider, req, signature)) {
        return res.status(400).json({ error: 'Webhook signature verification failed' });
      }

      // Webhook payload parsing depends on provider
      let paymentId: string;
      let providerId: string;
      let success: boolean;

      if (provider === 'stripe') {
        // Stripe sends event data, we need to extract payment info
        const event = req.body as Record<string, unknown>;
        const eventData = event.data as Record<string, unknown> | undefined;
        const eventObject = eventData?.object as Record<string, unknown> | undefined;
        const metadata = eventObject?.metadata as Record<string, unknown> | undefined;
        if (event.type === 'payment_intent.succeeded') {
          paymentId = metadata?.paymentId as string;
          providerId = eventObject?.id as string;
          success = true;
        } else if (event.type === 'payment_intent.payment_failed') {
          paymentId = metadata?.paymentId as string;
          providerId = eventObject?.id as string;
          success = false;
        } else {
          return res.status(400).json({ error: 'Unsupported Stripe event type' });
        }
      } else if (provider === 'mercado_pago') {
        // Mercado Pago sends payment data directly
        const data = req.body as Record<string, unknown>;
        const metadata = data.metadata as Record<string, unknown> | undefined;
        paymentId = (metadata?.paymentId as string) || (data.id as string);
        providerId = data.id as string;
        success = data.status === 'approved';
      } else {
        // This should never be reached due to allowlist check above
        return res.status(400).json({ error: 'Invalid provider configuration' });
      }

      if (!paymentId || !providerId || typeof success !== 'boolean') {
        return res.status(400).json({ error: 'Invalid webhook payload' });
      }

      const dto: ProcessPaymentDTO = {
        paymentId,
        providerId,
        success,
        requesterId: 'system:webhook',
      };

      const payment = await this.paymentUseCases.processPayment(dto);
      res.json(payment.toPersistence());
    } catch (error) {
      next(error);
    }
  }

  /**
   * Verifies webhook signature based on payment provider
   * @returns true if signature is valid, false otherwise
   */
  private verifyWebhookSignature(provider: string, req: Request, signature: string | undefined): boolean {
    if (!signature) {
      return false;
    }

    try {
      switch (provider) {
        case 'stripe': {
          const stripeSecret = process.env.STRIPE_WEBHOOK_SECRET;
          if (!stripeSecret) {
            console.error('STRIPE_WEBHOOK_SECRET not configured');
            return false;
          }

          // Get raw body for Stripe signature verification
          const rawBody = (req as { rawBody?: Buffer }).rawBody;
          if (!rawBody) {
            console.error('Raw body not available for Stripe signature verification');
            return false;
          }

          Stripe.webhooks.constructEvent(rawBody, signature, stripeSecret);
          return true;
        }

        case 'mercado_pago': {
          const mpSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
          if (!mpSecret) {
            console.error('MERCADO_PAGO_WEBHOOK_SECRET not configured');
            return false;
          }

          // Mercado Pago uses HMAC SHA256
          const rawBody = (req as { rawBody?: Buffer }).rawBody;
          if (!rawBody) {
            console.error('Raw body not available for Mercado Pago signature verification');
            return false;
          }

          const expectedSignature = crypto
            .createHmac('sha256', mpSecret)
            .update(rawBody)
            .digest('hex');

          // Compare signatures using constant-time comparison
          return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(expectedSignature)
          );
        }

        default:
          console.warn(`Unknown payment provider for webhook: ${provider}`);
          return false;
      }
    } catch (error) {
      console.error(`Webhook signature verification failed for ${provider}:`, error);
      return false;
    }
  }

  async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      // Admin only
      if (user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      const { id } = req.params;
      await this.paymentUseCases.delete(id, user.role);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}