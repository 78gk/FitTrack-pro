'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Wand2, Loader2, CheckCircle } from 'lucide-react'

interface WorkoutPlanGeneratorProps {
  userId: string
  onPlanGenerated?: (plan: any) => void
}

export function WorkoutPlanGenerator({ userId, onPlanGenerated }: WorkoutPlanGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedPlan, setGeneratedPlan] = useState<any>(null)
  const [formData, setFormData] = useState({
    goals: '',
    fitnessLevel: 'beginner',
    preferences: '',
    sessionDuration: 45,
    availableDays: [] as string[]
  })

  const goals = [
    'weight_loss',
    'muscle_gain',
    'strength',
    'endurance',
    'flexibility',
    'general_fitness'
  ]

  const fitnessLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ]

  const weekDays = [
    { id: 'monday', label: 'Monday' },
    { id: 'tuesday', label: 'Tuesday' },
    { id: 'wednesday', label: 'Wednesday' },
    { id: 'thursday', label: 'Thursday' },
    { id: 'friday', label: 'Friday' },
    { id: 'saturday', label: 'Saturday' },
    { id: 'sunday', label: 'Sunday' }
  ]

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter(d => d !== day)
        : [...prev.availableDays, day]
    }))
  }

  const handleGeneratePlan = async () => {
    if (formData.availableDays.length === 0) {
      alert('Please select at least one available day')
      return
    }

    setIsGenerating(true)
    setGeneratedPlan(null)

    try {
      const response = await fetch('/api/workout-plans/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          goals: formData.goals,
          fitnessLevel: formData.fitnessLevel,
          preferences: formData.preferences,
          availableDays: formData.availableDays,
          sessionDuration: formData.sessionDuration
        })
      })

      const result = await response.json()

      if (result.success) {
        setGeneratedPlan(result.workoutPlan)
        onPlanGenerated?.(result.workoutPlan)
      } else {
        alert('Failed to generate workout plan: ' + result.error)
      }
    } catch (error) {
      console.error('Error generating workout plan:', error)
      alert('Failed to generate workout plan')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            AI Workout Plan Generator
          </CardTitle>
          <CardDescription>
            Get a personalized workout plan tailored to your goals and preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="goals">Primary Goal</Label>
              <Select value={formData.goals} onValueChange={(value) => setFormData(prev => ({ ...prev, goals: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your primary goal" />
                </SelectTrigger>
                <SelectContent>
                  {goals.map(goal => (
                    <SelectItem key={goal} value={goal}>
                      {goal.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fitnessLevel">Fitness Level</Label>
              <Select value={formData.fitnessLevel} onValueChange={(value) => setFormData(prev => ({ ...prev, fitnessLevel: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your fitness level" />
                </SelectTrigger>
                <SelectContent>
                  {fitnessLevels.map(level => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sessionDuration">Session Duration (minutes)</Label>
            <Input
              id="sessionDuration"
              type="number"
              min="15"
              max="120"
              value={formData.sessionDuration}
              onChange={(e) => setFormData(prev => ({ ...prev, sessionDuration: parseInt(e.target.value) || 45 }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Available Days</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {weekDays.map(day => (
                <div key={day.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={day.id}
                    checked={formData.availableDays.includes(day.id)}
                    onCheckedChange={() => handleDayToggle(day.id)}
                  />
                  <Label htmlFor={day.id} className="text-sm">
                    {day.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferences">Additional Preferences (Optional)</Label>
            <Textarea
              id="preferences"
              placeholder="e.g., Prefer bodyweight exercises, have access to gym equipment, enjoy outdoor activities..."
              value={formData.preferences}
              onChange={(e) => setFormData(prev => ({ ...prev, preferences: e.target.value }))}
              rows={3}
            />
          </div>

          <Button 
            onClick={handleGeneratePlan} 
            disabled={isGenerating || !formData.goals || formData.availableDays.length === 0}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Your Personalized Plan...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Generate Workout Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedPlan && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              Your Personalized Workout Plan
            </CardTitle>
            <CardDescription className="text-green-700">
              {generatedPlan.name} - {generatedPlan.duration} weeks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Description</h4>
                <p className="text-green-700">{generatedPlan.description}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {generatedPlan.difficulty}
                </Badge>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  {generatedPlan.goal.replace('_', ' ')}
                </Badge>
              </div>

              <div>
                <h4 className="font-semibold text-green-800 mb-2">Weekly Schedule</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {generatedPlan.workouts.map((workout: any, index: number) => (
                    <div key={index} className="bg-white p-3 rounded-lg border border-green-200">
                      <h5 className="font-medium text-green-800">{workout.name}</h5>
                      <p className="text-sm text-green-600">{workout.duration} minutes</p>
                      <p className="text-sm text-green-600">{workout.exercises.length} exercises</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}