'use client'

import { useEffect, useState } from 'react'

interface User {
  id: string
  email: string
  name?: string
  age?: number
  height?: number
  weight?: number
  fitnessLevel?: string
  goals?: string
}

export function useDemoUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeDemoUser = async () => {
      try {
        // Check if demo user exists
        const response = await fetch('/api/users?email=demo@example.com')
        const result = await response.json()

        if (result.success) {
          setUser(result.user)
        } else {
          // Create demo user
          const createResponse = await fetch('/api/users', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: 'demo@example.com',
              name: 'Demo User',
              age: 30,
              height: 175,
              weight: 75,
              fitnessLevel: 'intermediate',
              goals: 'muscle_gain'
            })
          })

          const createResult = await createResponse.json()
          if (createResult.success) {
            setUser(createResult.user)
          }
        }
      } catch (error) {
        console.error('Error initializing demo user:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeDemoUser()
  }, [])

  return { user, loading }
}