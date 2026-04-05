import { auth } from '@/lib/auth'

export const login = async (_: any, { email, password }: { email: string; password: string }) => {
  try {
    // Use Better Auth server methods to sign in
    const result = await auth.api.signInEmail({
      body: {
        email,
        password,
      }
    })
    
    return {
      success: true,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        createdAt: result.user.createdAt,
      },
      message: 'Login successful'
    }
  } catch (error: any) {
    return {
      success: false,
      user: null,
      message: error.message || 'Invalid email or password'
    }
  }
}