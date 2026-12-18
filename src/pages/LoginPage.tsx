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

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading: authLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string; password: string }>();

  const onSubmit = async (data: { email: string; password: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      await login(data);
      navigate('/booking');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao fazer login. Verifique suas credenciais.');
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
                  Faça login para continuar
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

              <ScrollReveal direction="left" delay={0.3}>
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
                <div className="flex justify-end mt-2">
                  <Link
                    to="/forgot-password"
                    className="text-sm text-accent-400 hover:text-accent-300"
                  >
                    Esqueci a senha
                  </Link>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.35}>
                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                  loading={isLoading}
                  loadingPosition="left"
                  leftIcon={<Icons name="log-in" className="w-5 h-5" />}
                >
                  Entrar
                </Button>
              </ScrollReveal>
            </form>

            <ScrollReveal direction="up" delay={0.4} className="mt-8 text-center text-gray-400">
              <p>
                Não tem conta?{' '}
                <Link to="/register" className="text-accent-400 hover:text-accent-300 font-medium">
                  Cadastre-se
                </Link>
              </p>
            </ScrollReveal>
          </Card>
        </ScrollReveal>
      </div>
    </PublicRoute>
  );
};

export default LoginPage;