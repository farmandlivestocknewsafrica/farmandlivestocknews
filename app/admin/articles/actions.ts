'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export async function deleteArticle(articleId: string) {
  try {
    const h = await headers()
    const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost'
    const proto = h.get('x-forwarded-proto') ?? 'https'
    const baseUrl = process.env.NEXTAUTH_URL || `${proto}://${host}`

    const response = await fetch(
      `${baseUrl}/api/admin/articles/${articleId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to delete article')
    }

    // Revalidate the articles list page
    revalidatePath('/admin/articles')

    return { success: true }
  } catch (error) {
    console.error('[v0] Error deleting article:', error)
    throw error
  }
}
