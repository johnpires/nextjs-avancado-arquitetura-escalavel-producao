'use server';

import { stripe, PLANS, type PlanKey } from '@/lib/stripe';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';

export async function createCheckoutSession(
  orgSlug: string,
  plan: Exclude<PlanKey, 'FREE'>
) {
  const session = await auth();
  if (!session) redirect('/login');

  const org = await db.organization.findFirst({
    where: {
      slug: orgSlug,
      members: {
        some: { userId: session.user.id, role: 'OWNER' },
      },
    },
  });

  if (!org) {
    throw new Error('Organização não encontrada ou sem permissão');
  }

  let customerId = org.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email!,
      name: org.name,
      metadata: { organizationId: org.id },
    });
    customerId = customer.id;
    await db.organization.update({
      where: { id: org.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: PLANS[plan].priceId,
        quantity: 1,
      },
    ],
    success_url: `${process.env.APP_URL}/dashboard/${orgSlug}/settings?success=true`,
    cancel_url: `${process.env.APP_URL}/dashboard/${orgSlug}/settings?canceled=true`,
    metadata: {
      organizationId: org.id,
      plan,
    },
    subscription_data: {
      metadata: { organizationId: org.id, plan },
    },
  });

  redirect(checkoutSession.url!);
}

export async function createPortalSession(orgSlug: string) {
  const session = await auth();
  if (!session) redirect('/login');

  const org = await db.organization.findFirst({
    where: {
      slug: orgSlug,
      members: { some: { userId: session.user.id, role: 'OWNER' } },
    },
  });

  if (!org?.stripeCustomerId) {
    throw new Error('Nenhuma assinatura ativa encontrada');
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: org.stripeCustomerId,
    return_url: `${process.env.APP_URL}/dashboard/${orgSlug}/settings`,
  });

  redirect(portalSession.url);
}
