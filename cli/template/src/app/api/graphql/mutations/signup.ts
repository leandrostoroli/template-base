import { auth } from '@/lib/auth'

export const signup = async (_: any, { email, password, name }: { email: string; password: string; name: string }) => {
  try {
    // Use Better Auth server methods directly
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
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
      message: 'User created successfully'
    }
  } catch (error: any) {
    return {
      success: false,
      user: null,
      message: error.message || 'An error occurred during signup'
    }
  }
}