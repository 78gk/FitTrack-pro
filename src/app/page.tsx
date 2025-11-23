'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Activity, 
  Calendar, 
  TrendingUp, 
  Target, 
  Clock,
  Flame,
  Dumbbell,
  Play,
  CheckCircle,
  BarChart3,
  User,
  Plus
} from 'lucide-react'
import { WorkoutSession } from '@/components/WorkoutSession'
import { WorkoutPlanGenerator } from '@/components/WorkoutPlanGenerator'
import { ExerciseLibrary } from '@/components/ExerciseLibrary'
import { ProgressTracker } from '@/components/ProgressTracker'
import { UserProfile } from '@/components/UserProfile'
import { useDemoUser } from '@/hooks/useDemoUser'

interface UserStats {
  totalWorkouts: number
  completedWorkouts: number
  currentStreak: number
  totalMinutes: number
  caloriesBurned: number
  thisWeekWorkouts: number
  weeklyGoal: number
}

interface WorkoutSession {
  id: string
  workoutId: string
  workout: {
    id: string
    name: string
    description?: string
    duration: number
    workoutExerciseSessions: Array<{
      id: string
      exercise: {
        id: string
        name: string
        instructions?: string
      }
      sets: number
      reps?: number
      weight?: number
      restTime: number
    }>
  }
  date: string
  duration: number
  completed: boolean
  notes?: string
}

export default function FitnessTracker() {
  const { user, loading } = useDemoUser()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [workoutSessions, setWorkoutSessions] = useState<WorkoutSession[]>([])
  const [activeWorkout, setActiveWorkout] = useState<any>(null)
  const [showWorkoutSession, setShowWorkoutSession] = useState(false)

  // Mock workout data for demonstration
  const mockWorkouts = [
    {
      id: '1',
      name: 'Upper Body Strength',
      description: 'Build upper body muscle and strength',
      duration: 45,
      exercises: [
        {
          id: 'ex1',
          name: 'Push-ups',
          sets: 3,
          reps: 12,
          restTime: 60,
          instructions: 'Classic bodyweight exercise for chest, shoulders, and triceps'
        },
        {
          id: 'ex2',
          name: 'Bench Press',
          sets: 3,
          reps: 10,
          weight: 60,
          restTime: 90,
          instructions: 'Primary chest exercise using barbell'
        },
        {
          id: 'ex3',
          name: 'Bicep Curls',
          sets: 3,
          reps: 12,
          weight: 15,
          restTime: 60,
          instructions: 'Isolation exercise for biceps'
        }
      ]
    },
    {
      id: '2',
      name: 'Lower Body Power',
      description: 'Develop leg strength and power',
      duration: 40,
      exercises: [
        {
          id: 'ex4',
          name: 'Squats',
          sets: 4,
          reps: 15,
          weight: 50,
          restTime: 90,
          instructions: 'Fundamental lower body exercise for quads, glutes, and hamstrings'
        },
        {
          id: 'ex5',
          name: 'Lunges',
          sets: 3,
          reps: 12,
          restTime: 60,
          instructions: 'Single-leg exercise for legs and glutes'
        }
      ]
    },
    {
      id: '3',
      name: 'Core & Cardio',
      description: 'Strengthen core and improve cardiovascular fitness',
      duration: 30,
      exercises: [
        {
          id: 'ex6',
          name: 'Plank',
          sets: 3,
          duration: 60,
          restTime: 45,
          instructions: 'Core strengthening exercise'
        },
        {
          id: 'ex7',
          name: 'Jumping Jacks',
          sets: 3,
          duration: 45,
          restTime: 30,
          instructions: 'Bodyweight cardio exercise'
        }
      ]
    }
  ]

  useEffect(() => {
    if (user) {
      fetchUserStats()
      fetchWorkoutSessions()
    }
  }, [user])

  const fetchUserStats = async () => {
    try {
      const response = await fetch(`/api/stats?userId=${user?.id}`)
      const result = await response.json()
      
      if (result.success) {
        setUserStats(result.stats)
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
    }
  }

  const fetchWorkoutSessions = async () => {
    try {
      const response = await fetch(`/api/workout-sessions?userId=${user?.id}`)
      const result = await response.json()
      
      if (result.success) {
        setWorkoutSessions(result.workoutSessions)
      }
    } catch (error) {
      console.error('Error fetching workout sessions:', error)
    }
  }

  const startWorkout = (workout: any) => {
    setActiveWorkout(workout)
    setShowWorkoutSession(true)
  }

  const completeWorkoutSession = async (sessionData: any) => {
    try {
      // Create workout session in database
      const response = await fetch('/api/workout-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workoutId: sessionData.workoutId,
          userId: user?.id,
          duration: sessionData.duration,
          notes: sessionData.notes
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // Update the session with exercise data
        const updateResponse = await fetch(`/api/workout-sessions/${result.workoutSession.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            completed: true,
            duration: sessionData.duration,
            exerciseSessions: sessionData.exerciseSessions
          })
        })

        if (updateResponse.ok) {
          setShowWorkoutSession(false)
          setActiveWorkout(null)
          fetchUserStats()
          fetchWorkoutSessions()
        }
      }
    } catch (error) {
      console.error('Error completing workout session:', error)
    }
  }

  const getWeeklyProgress = () => {
    if (!userStats) return 0
    return Math.min((userStats.thisWeekWorkouts / userStats.weeklyGoal) * 100, 100)
  }

  const getTodayWorkout = () => {
    const today = new Date().toDateString()
    const todaySession = workoutSessions.find(session => 
      new Date(session.date).toDateString() === today
    )
    
    if (todaySession) {
      return {
        name: todaySession.workout.name,
        duration: todaySession.duration,
        exercises: todaySession.workout.workoutExerciseSessions.length,
        completed: todaySession.completed
      }
    }
    
    // Return a suggested workout for today
    return {
      name: 'Upper Body Strength',
      duration: 45,
      exercises: 6,
      completed: false
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading FitTrack Pro...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-orange-600" />
              FitTrack Pro
            </h1>
            <p className="text-gray-600 mt-2">Your personalized fitness journey starts here</p>
          </div>
          <div className="flex items-center gap-3">
            {userStats && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                <Flame className="w-4 h-4 mr-1" />
                {userStats.currentStreak} Day Streak
              </Badge>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setActiveTab('profile')}
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
          </div>
        </div>

        {/* Workout Session Modal */}
        {showWorkoutSession && activeWorkout && (
          <WorkoutSession
            workout={activeWorkout}
            onComplete={completeWorkoutSession}
            onClose={() => {
              setShowWorkoutSession(false)
              setActiveWorkout(null)
            }}
          />
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="workouts">Workouts</TabsTrigger>
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Workouts</p>
                      <p className="text-2xl font-bold text-gray-900">{userStats?.totalWorkouts || 0}</p>
                    </div>
                    <Activity className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Current Streak</p>
                      <p className="text-2xl font-bold text-gray-900">{userStats?.currentStreak || 0} days</p>
                    </div>
                    <Flame className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                      <p className="text-2xl font-bold text-gray-900">{userStats?.caloriesBurned || 0}</p>
                    </div>
                    <Target className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Minutes</p>
                      <p className="text-2xl font-bold text-gray-900">{userStats?.totalMinutes || 0}</p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Today's Workout & Weekly Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Today's Workout
                  </CardTitle>
                  <CardDescription>Your scheduled workout for today</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                      <div>
                        <h3 className="font-semibold text-gray-900">{getTodayWorkout().name}</h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {getTodayWorkout().duration} min
                          </span>
                          <span className="flex items-center gap-1">
                            <Dumbbell className="w-4 h-4" />
                            {getTodayWorkout().exercises} exercises
                          </span>
                        </div>
                      </div>
                      <Button 
                        className={getTodayWorkout().completed ? "bg-green-600 hover:bg-green-700" : "bg-orange-600 hover:bg-orange-700"}
                        size="sm"
                        onClick={() => startWorkout(mockWorkouts[0])}
                        disabled={getTodayWorkout().completed}
                      >
                        {getTodayWorkout().completed ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Completed
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 mr-2" />
                            Start
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Weekly Progress
                  </CardTitle>
                  <CardDescription>Your workout completion this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Weekly Goal</span>
                      <span className="text-sm text-gray-600">
                        {userStats?.thisWeekWorkouts || 0} / {userStats?.weeklyGoal || 5} workouts
                      </span>
                    </div>
                    <Progress value={getWeeklyProgress()} className="h-2" />
                    <div className="grid grid-cols-7 gap-1">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
                        <div
                          key={day}
                          className={`aspect-square flex items-center justify-center rounded text-xs font-medium ${
                            index < (userStats?.thisWeekWorkouts || 0) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {day}
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="workouts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Available Workouts</CardTitle>
                <CardDescription>Choose from our workout library</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mockWorkouts.map((workout) => (
                    <Card key={workout.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">{workout.name}</h3>
                            <Badge variant="secondary">
                              {workout.exercises.length} exercises
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{workout.description}</p>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {workout.duration}min
                            </span>
                            <Badge variant="outline">
                              Intermediate
                            </Badge>
                          </div>
                          <Button 
                            className="w-full" 
                            onClick={() => startWorkout(workout)}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Start Workout
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <ExerciseLibrary 
              onExerciseSelect={(exercise) => {
                console.log('Selected exercise:', exercise)
              }}
            />
          </TabsContent>

          <TabsContent value="plans" className="space-y-6">
            <WorkoutPlanGenerator 
              userId={user?.id || 'demo-user'} 
              onPlanGenerated={(plan) => {
                console.log('Generated plan:', plan)
                fetchUserStats()
                fetchWorkoutSessions()
              }}
            />
          </TabsContent>

          <TabsContent value="progress" className="space-y-6">
            <ProgressTracker userId={user?.id || 'demo-user'} />
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <UserProfile 
              userId={user?.id || 'demo-user'}
              onProfileUpdate={() => {
                fetchUserStats()
                fetchWorkoutSessions()
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}