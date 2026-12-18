import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Button } from '../components/ui/primitives/Button';
import { Input } from '../components/ui/primitives/Input';
import { Card } from '../components/ui/primitives/Card';
import { Icons } from '../components/ui/Icons';
import { useAuth } from '../context/AuthContext';
import { PublicRoute } from '../components/auth';
import { TextReveal } from '../components/ui/motion/TextReveal';
import { ScrollReveal } from '../components/ui/motion/ScrollReveal';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading: authLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<{
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone?: string;
  }>();

  const password = watch('password');

  const onSubmit = async (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    phone?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
      });
      navigate('/booking');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-barber-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PublicRoute>
      <div className="min-h-screen bg-barber-950 flex items-center justify-center p-4">
        <div className="relative">
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-400/5 via-transparent to-violet-500/5" />
          </div>
        </div>
        <ScrollReveal direction="up" className="w-full max-w-md">
          <Card variant="glassmorphism" shadow="heavy" padding="xl" radius="2xl">
            <ScrollReveal direction="up" delay={0.1}>
              <div className="text-center mb-10">
                <Link to="/" className="inline-block mb-6">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-full border border-accent-400/30 animate-pulse-slow" />
                    </div>
                    <Icons name="scissors" className="w-10 h-10 text-accent-400 relative z-10" animated="pulse" />
                  </div>
                </Link>
                <TextReveal
                  as="h1"
                  split="words"
                  staggerChildren={0.05}
                  className="text-3xl font-bold text-white mb-2 gradient-text"
                >
                  NOIR BARBER SHOP
                </TextReveal>
                <TextReveal
                  as="p"
                  split="words"
                  staggerChildren={0.03}
                  delayChildren={0.2}
                  className="text-gray-400"
                >
                  Crie sua conta para começar
                </TextReveal>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={0.2}>
              {error && (
                <div className="mb-8 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm flex items-center gap-2" role="alert">
                  <Icons name="alert-circle" className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </ScrollReveal>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <ScrollReveal direction="left" delay={0.25}>
                <Input
                  id="name"
                  type="text"
                  label="Nome completo"
                  placeholder="João Silva"
                  leftElement={<Icons name="user" className="w-5 h-5" />}
                  error={errors.name?.message}
                  {...register('name', {
                    required: 'Nome é obrigatório',
                    minLength: {
                      value: 2,
                      message: 'Nome deve ter pelo menos 2 caracteres',
                    },
                  })}
                  fullWidth
                  variant="outline"
                  size="md"
                  required
                />
              </ScrollReveal>

              <ScrollReveal direction="left" delay={0.3}>
                <Input
                  id="email"
                  type="email"
                  label="E-mail"
                  placeholder="seu@email.com"
                  leftElement={<Icons name="mail" className="w-5 h-5" />}
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'E-mail é obrigatório',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'E-mail inválido',
                    },
                  })}
                  fullWidth
                  variant="outline"
                  size="md"
                  required
                />
              </ScrollReveal>

              <ScrollReveal direction="left" delay={0.35}>
                <Input
                  id="phone"
                  type="tel"
                  label="Telefone (opcional)"
                  placeholder="(11) 99999-9999"
                  leftElement={<Icons name="phone" className="w-5 h-5" />}
                  {...register('phone')}
                  fullWidth
                  variant="outline"
                  size="md"
                />
              </ScrollReveal>

              <ScrollReveal direction="left" delay={0.4}>
                <Input
                  id="password"
                  type="password"
                  label="Senha"
                  placeholder="••••••••"
                  leftElement={<Icons name="lock" className="w-5 h-5" />}
                  error={errors.password?.message}
                  {...register('password', {
                    required: 'Senha é obrigatória',
                    minLength: {
                      value: 6,
                      message: 'Senha deve ter pelo menos 6 caracteres',
                    },
                  })}
                  fullWidth
                  variant="outline"
                  size="md"
                  required
                />
              </ScrollReveal>

              <ScrollReveal direction="left" delay={0.45}>
                <Input
                  id="confirmPassword"
                  type="password"
                  label="Confirmar senha"
                  placeholder="••••••••"
                  leftElement={<Icons name="lock" className="w-5 h-5" />}
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword', {
                    required: 'Confirmação de senha é obrigatória',
                    validate: (value: string) => value === password || 'As senhas não coincidem',
                  })}
                  fullWidth
                  variant="outline"
                  size="md"
                  required
                />
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.5}>
                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                  loading={isLoading}
                  loadingPosition="left"
                  leftIcon={<Icons name="user-plus" className="w-5 h-5" />}
                >
                  Criar conta
                </Button>
              </ScrollReveal>
            </form>

            <ScrollReveal direction="up" delay={0.55} className="mt-8 text-center text-gray-400">
              <p>
                Já tem conta?{' '}
                <Link to="/login" className="text-accent-400 hover:text-accent-300 font-medium">
                  Faça login
                </Link>
              </p>
            </ScrollReveal>
          </Card>
        </ScrollReveal>
      </div>
    </PublicRoute>
  );
};

export default RegisterPage;