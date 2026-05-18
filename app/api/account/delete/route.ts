import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function DELETE() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  try {
    // Cascade delete key data; explicit to ensure cleanup
    await prisma.document.deleteMany({ where: { candidateId: userId } }).catch(()=>{})
    await prisma.application.deleteMany({ where: { candidateId: userId } }).catch(()=>{})
    await prisma.job.deleteMany({ where: { employerId: userId } }).catch(()=>{})
    await prisma.candidate.deleteMany({ where: { userId } })
    await prisma.employer.deleteMany({ where: { userId } })
    await prisma.account.deleteMany({ where: { userId } }).catch(()=>{})
    await prisma.session.deleteMany({ where: { userId } }).catch(()=>{})
    await prisma.user.delete({ where: { id: userId } })
    return NextResponse.json({ ok: true })
  } catch (e:any) {
    return NextResponse.json({ error: e.message || 'Deletion failed' }, { status: 500 })
  }
}


