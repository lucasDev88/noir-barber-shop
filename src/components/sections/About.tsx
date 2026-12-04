'use client';

import { motion } from 'framer-motion';
import { teamMembers, stats, BARBERSHOP_NAME } from '../../data/barbershop';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Icons } from '../ui/Icons';

export function About() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' as const },
    },
  };

  const statVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: (i: number) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: 0.2 + i * 0.1, duration: 0.5, ease: 'easeOut' as const },
    }),
  };

  return (
    <section
      id="about"
      className="section relative bg-barber-950"
      aria-labelledby="about-title"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-barber-950 via-barber-900/50 to-barber-950" aria-hidden="true" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-accent-500/3 blur-3xl" aria-hidden="true" />
      <div className="absolute inset-0 bg-noise opacity-20" aria-hidden="true" />

      <div className="container-custom relative">
        {/* Header */}
        <motion.div
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' as const }}
        >
          <Badge variant="outline" size="lg" className="mb-4">
            <Icons.shield className="w-4 h-4" />
            Nossa História
          </Badge>
          <h2
            id="about-title"
            className="heading-display text-fluid-3xl lg:fluid-4xl font-bold tracking-tight text-barber-100 mb-4"
          >
            Mais que cortes,{' '}
            <span className="text-gradient-accent">criamos identidade</span>
          </h2>
          <p className="text-fluid-lg text-barber-400 leading-relaxed">
            Fundada em 2010, a {BARBERSHOP_NAME} nasceu da paixão pela barbearia clássica e da busca pela excelência no grooming masculino.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16 lg:mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              variants={statVariants}
              custom={index}
              className="text-center p-6 lg:p-8 glass rounded-2xl border border-white/10"
            >
              <div className="font-display font-bold text-fluid-4xl lg:fluid-5xl text-accent-400 mb-2">
                {stat.value}
              </div>
              <div className="text-fluid-sm text-barber-400 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Philosophy */}
        <motion.div
          className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-16 lg:mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' as const }}
        >
          <div className="space-y-6">
            <h3 className="heading-display text-fluid-2xl lg:fluid-3xl font-bold tracking-tight text-barber-100">
              Nossa{' '}
              <span className="text-gradient">filosofia</span>
            </h3>
            <div className="space-y-4 text-fluid-base text-barber-300 leading-relaxed">
              <p>
                Acreditamos que o corte de cabelo e a barba são extensões da personalidade de cada homem.
                Não seguimos tendências cegamente — criamos estilos que valorizam seus traços únicos e seu estilo de vida.
              </p>
              <p>
                Cada barbeiro da nossa equipe passa por treinamento contínuo em técnicas clássicas e modernas,
                visagismo masculino e tratamentos capilares avançados. Utilizamos apenas produtos premium,
                livres de parabenos e sulfatos, desenvolvidos especificamente para o cabelo e a pele masculina.
              </p>
              <p>
                O resultado? Uma experiência que vai além do corte: um momento de autocuidado, relaxamento
                e transformação. Venha descobrir por que somos a barbearia mais bem avaliada da região.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-square max-w-md mx-auto rounded-3xl overflow-hidden relative">
              <img
                src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=600&h=600&fit=crop"
                alt="Interior da barbearia Noir com cadeiras vintage e iluminação ambiente"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-barber-950/60 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-6 -left-6 lg:-bottom-8 lg:-left-8 glass p-4 lg:p-6 rounded-2xl max-w-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center">
                  <Icons.award className="w-5 h-5 text-barber-950" />
                </div>
                <div>
                  <p className="font-display font-semibold text-barber-100">Excelência Reconhecida</p>
                  <p className="text-fluid-xs text-barber-400">4.9★ · 2.800+ avaliações</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease: 'easeOut' as const }}
        >
          <div className="text-center mb-12">
            <h3 className="heading-display text-fluid-2xl lg:fluid-3xl font-bold tracking-tight text-barber-100 mb-4">
              Conheça nossa{' '}
              <span className="text-gradient-accent">equipe</span>
            </h3>
            <p className="text-fluid-lg text-barber-400 max-w-2xl mx-auto">
              Barbeiros especialistas, cada um com sua expertise única, unidos pela paixão pela excelência.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {teamMembers.map((member, index) => (
              <motion.article
                key={member.id}
                variants={itemVariants}
                custom={index}
                className="group"
              >
                <Card variant="glass" hover className="overflow-hidden">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-barber-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {member.instagram && (
                      <div className="absolute bottom-4 left-4 right-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                        <a
                          href={`https://instagram.com/${member.instagram.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full px-4 py-3 glass rounded-xl text-center text-barber-300 hover:text-accent-400 transition-colors flex items-center justify-center gap-2"
                        >
                          <Icons.instagram className="w-5 h-5" />
                          <span className="font-medium">@{member.instagram.replace('@', '')}</span>
                        </a>
                      </div>
                    )}
                  </div>
                  <CardContent className="pt-6 text-center">
                    <h4 className="font-display font-semibold text-fluid-lg text-barber-100">{member.name}</h4>
                    <p className="text-fluid-sm text-accent-400 font-medium mb-3">{member.role}</p>
                    <p className="text-fluid-sm text-barber-400 mb-4 leading-relaxed">{member.bio}</p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {member.specialties.map((specialty, i) => (
                        <Badge key={i} variant="outline" size="sm">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}