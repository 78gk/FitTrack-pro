'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle,
  Clock,
  Flame,
  Timer,
  ChevronRight,
  ChevronLeft
} from 'lucide-react'

interface Exercise {
  id: string
  name: string
  sets: number
  reps?: number
  weight?: number
  duration?: number
  restTime: number
  instructions?: string
  completed: boolean
}

interface WorkoutSessionProps {
  workout: {
    id: string
    name: string
    description?: string
    duration: number
    exercises: Exercise[]
  }
  onComplete: (sessionData: any) => void
  onClose: () => void
}

export function WorkoutSession({ workout, onComplete, onClose }: WorkoutSessionProps) {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [currentSet, setCurrentSet] = useState(1)
  const [isResting, setIsResting] = useState(false)
  const [restTimeLeft, setRestTimeLeft] = useState(0)
  const [workoutTime, setWorkoutTime] = useState(0)
  const [isWorkoutActive, setIsWorkoutActive] = useState(false)
  const [completedExercises, setCompletedExercises] = useState<Exercise[]>([])

  const currentExercise = workout.exercises[currentExerciseIndex]
  const progress = ((currentExerciseIndex + (currentSet - 1) / currentExercise.sets) / workout.exercises.length) * 100

  useEffect(() => {
    let interval: NodeJS.Timeout
    
    if (isWorkoutActive && !isResting) {
      interval = setInterval(() => {
        setWorkoutTime(prev => prev + 1)
      }, 1000)
    }
    
    return () => clearInterval(interval)
  }, [isWorkoutActive, isResting])

  useEffect(() => {
    let interval: NodeJS.Timeout
    
    if (isResting && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft(prev => {
          if (prev <= 1) {
            setIsResting(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    
    return () => clearInterval(interval)
  }, [isResting, restTimeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startWorkout = () => {
    setIsWorkoutActive(true)
  }

  const completeSet = () => {
    const updatedExercise = {
      ...currentExercise,
      completed: currentSet === currentExercise.sets
    }

    if (currentSet === currentExercise.sets) {
      // Move to next exercise
      setCompletedExercises(prev => [...prev, updatedExercise])
      
      if (currentExerciseIndex < workout.exercises.length - 1) {
        setCurrentExerciseIndex(prev => prev + 1)
        setCurrentSet(1)
        startRest()
      } else {
        // Workout complete
        completeWorkout()
      }
    } else {
      // Next set
      setCurrentSet(prev => prev + 1)
      startRest()
    }
  }

  const startRest = () => {
    setIsResting(true)
    setRestTimeLeft(currentExercise.restTime)
  }

  const skipRest = () => {
    setIsResting(false)
    setRestTimeLeft(0)
  }

  const completeWorkout = () => {
    const sessionData = {
      workoutId: workout.id,
      duration: workoutTime,
      completed: true,
      exerciseSessions: completedExercises.map(exercise => ({
        exerciseId: exercise.id,
        sets: exercise.sets,
        reps: exercise.reps,
        weight: exercise.weight,
        duration: exercise.duration,
        restTime: exercise.restTime,
        completed: exercise.completed
      }))
    }
    
    onComplete(sessionData)
  }

  const goToPreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1)
      setCurrentSet(1)
      setIsResting(false)
      setRestTimeLeft(0)
    }
  }

  const goToNextExercise = () => {
    if (currentExerciseIndex < workout.exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1)
      setCurrentSet(1)
      setIsResting(false)
      setRestTimeLeft(0)
    }
  }

  if (!currentExercise) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">{workout.name}</h2>
            <Button variant="ghost" onClick={onClose}>×</Button>
          </div>
          
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Exercise {currentExerciseIndex + 1} of {workout.exercises.length}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
          
          {/* Timer */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 text-blue-600" />
              <span className="font-mono text-lg">{formatTime(workoutTime)}</span>
            </div>
            {isResting && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <span className="font-mono text-lg text-orange-600">{formatTime(restTimeLeft)}</span>
                <Button size="sm" variant="outline" onClick={skipRest}>Skip Rest</Button>
              </div>
            )}
          </div>
        </div>

        {/* Exercise Content */}
        <div className="p-6">
          {isResting ? (
            <div className="text-center py-12">
              <div className="text-6xl font-bold text-orange-600 mb-4">
                {formatTime(restTimeLeft)}
              </div>
              <h3 className="text-2xl font-semibold mb-2">Rest Time</h3>
              <p className="text-gray-600">Get ready for your next set!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Exercise Info */}
              <div>
                <h3 className="text-xl font-semibold mb-2">{currentExercise.name}</h3>
                {currentExercise.instructions && (
                  <p className="text-gray-600 mb-4">{currentExercise.instructions}</p>
                )}
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    Set {currentSet} of {currentExercise.sets}
                  </Badge>
                  {currentExercise.reps && (
                    <Badge variant="secondary">{currentExercise.reps} reps</Badge>
                  )}
                  {currentExercise.weight && (
                    <Badge variant="secondary">{currentExercise.weight} kg</Badge>
                  )}
                  {currentExercise.duration && (
                    <Badge variant="secondary">{currentExercise.duration} sec</Badge>
                  )}
                  <Badge variant="outline">
                    {currentExercise.restTime}s rest
                  </Badge>
                </div>
              </div>

              {/* Exercise Image/Placeholder */}
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <div className="text-4xl mb-2">💪</div>
                <p className="text-gray-600">Exercise demonstration</p>
              </div>

              {/* Action Buttons */}
              {!isWorkoutActive ? (
                <div className="text-center">
                  <Button onClick={startWorkout} size="lg" className="bg-green-600 hover:bg-green-700">
                    <Play className="w-5 h-5 mr-2" />
                    Start Workout
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="outline" 
                      onClick={goToPreviousExercise}
                      disabled={currentExerciseIndex === 0}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>
                    
                    <Button 
                      onClick={completeSet}
                      size="lg"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Complete Set
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      onClick={goToNextExercise}
                      disabled={currentExerciseIndex === workout.exercises.length - 1}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Exercise Navigation */}
        <div className="p-6 border-t bg-gray-50">
          <div className="flex gap-2 overflow-x-auto">
            {workout.exercises.map((exercise, index) => (
              <Button
                key={exercise.id}
                variant={index === currentExerciseIndex ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setCurrentExerciseIndex(index)
                  setCurrentSet(1)
                  setIsResting(false)
                  setRestTimeLeft(0)
                }}
                className="min-w-fit"
              >
                {index + 1}. {exercise.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}