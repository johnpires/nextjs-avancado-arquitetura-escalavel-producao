'use server';

import { db } from '@/lib/db';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const OrganizationSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50),
});

export async function createOrganization(prevState: any, formData: FormData) {
  const session = await auth();
  if (!session) redirect('/login');

  const validated = OrganizationSchema.safeParse({
    name: formData.get('name'),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { name } = validated.data;
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  // Verifica se slug já existe
  const existing = await db.organization.findUnique({ where: { slug } });
  if (existing) {
    return { errors: { name: ['Já existe uma organização com esse nome'] } };
  }

  const org = await db.organization.create({
    data: {
      name,
      slug,
      members: {
        create: {
          userId: session.user.id,
          role: 'OWNER',
        },
      },
    },
  });

  redirect(`/dashboard/${org.slug}`);
}

export async function updateOrganization(
  orgId: string,
  prevState: any,
  formData: FormData
) {
  const session = await auth();
  if (!session) redirect('/login');

  // Verifica se é owner ou admin
  const member = await db.member.findFirst({
    where: {
      userId: session.user.id,
      organizationId: orgId,
      role: { in: ['OWNER', 'ADMIN'] },
    },
    include: { organization: true },
  });

  if (!member) {
    return { error: 'Sem permissão para editar esta organização' };
  }

  const name = formData.get('name') as string;
  if (!name || name.length < 2) {
    return { errors: { name: ['Nome deve ter pelo menos 2 caracteres'] } };
  }

  await db.organization.update({
    where: { id: orgId },
    data: { name },
  });

  revalidatePath(`/dashboard/${member.organization.slug}`);
  return { success: true };
}
