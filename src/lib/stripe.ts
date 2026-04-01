import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
});

export const PLANS = {
  FREE: {
    name: 'Free',
    priceId: null,
    price: 0,
    features: [
      '3 projetos',
      '5 membros por organização',
      '100 tarefas por projeto',
      'Suporte por email',
    ],
    limits: {
      projects: 3,
      members: 5,
      tasksPerProject: 100,
    },
  },
  PRO: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    price: 49,
    features: [
      'Projetos ilimitados',
      '25 membros por organização',
      'Tarefas ilimitadas',
      'Relatórios avançados',
      'Integrações (GitHub, Slack)',
      'Suporte prioritário',
    ],
    limits: {
      projects: Infinity,
      members: 25,
      tasksPerProject: Infinity,
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID!,
    price: 199,
    features: [
      'Tudo do Pro',
      'Membros ilimitados',
      'SSO (SAML/OIDC)',
      'Auditoria completa',
      'SLA 99.9%',
      'Suporte dedicado',
      'Onboarding personalizado',
    ],
    limits: {
      projects: Infinity,
      members: Infinity,
      tasksPerProject: Infinity,
    },
  },
} as const;

export type PlanKey = keyof typeof PLANS;
