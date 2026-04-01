import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { headers } from 'next/headers';
import type Stripe from 'stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get('stripe-signature');

  if (!signature) {
    return Response.json({ error: 'Assinatura ausente' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return Response.json({ error: 'Assinatura inválida' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { organizationId, plan } = session.metadata ?? {};

        if (organizationId && plan) {
          await db.organization.update({
            where: { id: organizationId },
            data: {
              plan: plan as any,
              stripeSubscriptionId: session.subscription as string,
              stripePriceId: (session as any).line_items?.data[0]?.price?.id,
            },
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = invoice.subscription as string;

        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        const { organizationId } = subscription.metadata;

        if (organizationId) {
          await db.organization.update({
            where: { id: organizationId },
            data: {
              stripeCurrentPeriodEnd: new Date(
                subscription.current_period_end * 1000
              ),
            },
          });
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const { organizationId } = subscription.metadata;

        if (organizationId) {
          await db.organization.update({
            where: { id: organizationId },
            data: {
              stripeCurrentPeriodEnd: new Date(
                subscription.current_period_end * 1000
              ),
            },
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const { organizationId } = subscription.metadata;

        if (organizationId) {
          await db.organization.update({
            where: { id: organizationId },
            data: {
              plan: 'FREE',
              stripeSubscriptionId: null,
              stripePriceId: null,
              stripeCurrentPeriodEnd: null,
            },
          });
        }
        break;
      }

      default:
        console.log(`Evento não tratado: ${event.type}`);
    }
  } catch (error) {
    console.error(`Erro ao processar evento ${event.type}:`, error);
    return Response.json(
      { error: 'Erro interno ao processar webhook' },
      { status: 500 }
    );
  }

  return Response.json({ received: true });
}
