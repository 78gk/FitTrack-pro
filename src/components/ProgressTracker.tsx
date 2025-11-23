'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  TrendingUp, 
  Calendar, 
  Target, 
  Award,
  Plus,
  Weight,
  Ruler,
  Camera,
  Trash2
} from 'lucide-react'

interface ProgressEntry {
  id: string
  date: string
  weight?: number
  bodyFat?: number
  measurements?: {
    chest?: number
    waist?: number
    arms?: number
    thighs?: number
  }
  notes?: string
}

interface ProgressTrackerProps {
  userId: string
}

export function ProgressTracker({ userId }: ProgressTrackerProps) {
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([])
  const [showAddEntry, setShowAddEntry] = useState(false)
  const [loading, setLoading] = useState(false)
  const [newEntry, setNewEntry] = useState({
    weight: '',
    bodyFat: '',
    chest: '',
    waist: '',
    arms: '',
    thighs: '',
    notes: ''
  })

  useEffect(() => {
    fetchProgressEntries()
  }, [userId])

  const fetchProgressEntries = async () => {
    try {
      const response = await fetch(`/api/progress?userId=${userId}`)
      const result = await response.json()
      
      if (result.success) {
        setProgressEntries(result.progressLogs)
      }
    } catch (error) {
      console.error('Error fetching progress entries:', error)
    }
  }

  const handleAddEntry = async () => {
    if (!newEntry.weight && !newEntry.bodyFat && !newEntry.chest && !newEntry.waist && !newEntry.arms && !newEntry.thighs) {
      alert('Please enter at least one measurement')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          weight: parseFloat(newEntry.weight) || undefined,
          bodyFat: parseFloat(newEntry.bodyFat) || undefined,
          measurements: {
            chest: parseFloat(newEntry.chest) || undefined,
            waist: parseFloat(newEntry.waist) || undefined,
            arms: parseFloat(newEntry.arms) || undefined,
            thighs: parseFloat(newEntry.thighs) || undefined
          },
          notes: newEntry.notes || undefined
        })
      })

      const result = await response.json()
      
      if (result.success) {
        setProgressEntries([result.progressLog, ...progressEntries])
        setNewEntry({
          weight: '',
          bodyFat: '',
          chest: '',
          waist: '',
          arms: '',
          thighs: '',
          notes: ''
        })
        setShowAddEntry(false)
      } else {
        alert('Failed to save progress entry')
      }
    } catch (error) {
      console.error('Error adding progress entry:', error)
      alert('Failed to save progress entry')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('Are you sure you want to delete this progress entry?')) {
      return
    }

    try {
      const response = await fetch(`/api/progress/${entryId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setProgressEntries(progressEntries.filter(entry => entry.id !== entryId))
      }
    } catch (error) {
      console.error('Error deleting progress entry:', error)
      alert('Failed to delete progress entry')
    }
  }

  const getWeightChange = () => {
    if (progressEntries.length < 2) return 0
    const current = progressEntries[0].weight || 0
    const previous = progressEntries[1].weight || 0
    return current - previous
  }

  const getBodyFatChange = () => {
    if (progressEntries.length < 2) return 0
    const current = progressEntries[0].bodyFat || 0
    const previous = progressEntries[1].bodyFat || 0
    return current - previous
  }

  const getLatestMeasurements = () => {
    return progressEntries[0]?.measurements || {}
  }

  const getWeightTrend = () => {
    if (progressEntries.length < 3) return 'stable'
    const weights = progressEntries.slice(0, 3).map(entry => entry.weight || 0)
    const trend = weights[2] - weights[0]
    if (trend > 1) return 'increasing'
    if (trend < -1) return 'decreasing'
    return 'stable'
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Weight</p>
                <p className="text-2xl font-bold text-gray-900">
                  {progressEntries[0]?.weight || '--'} kg
                </p>
                {getWeightChange() !== 0 && (
                  <p className={`text-sm ${getWeightChange() > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {getWeightChange() > 0 ? '+' : ''}{getWeightChange().toFixed(1)} kg
                  </p>
                )}
              </div>
              <Weight className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Body Fat</p>
                <p className="text-2xl font-bold text-gray-900">
                  {progressEntries[0]?.bodyFat || '--'} %
                </p>
                {getBodyFatChange() !== 0 && (
                  <p className={`text-sm ${getBodyFatChange() > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {getBodyFatChange() > 0 ? '+' : ''}{getBodyFatChange().toFixed(1)} %
                  </p>
                )}
              </div>
              <Target className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Chest</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getLatestMeasurements().chest || '--'} cm
                </p>
              </div>
              <Ruler className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Waist</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getLatestMeasurements().waist || '--'} cm
                </p>
              </div>
              <Ruler className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Entry */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Progress Tracking
              </CardTitle>
              <CardDescription>Track your measurements and progress over time</CardDescription>
            </div>
            <Button onClick={() => setShowAddEntry(!showAddEntry)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Entry
            </Button>
          </div>
        </CardHeader>
        
        {showAddEntry && (
          <CardContent className="border-t">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={newEntry.weight}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="75.5"
                  />
                </div>
                <div>
                  <Label htmlFor="bodyFat">Body Fat (%)</Label>
                  <Input
                    id="bodyFat"
                    type="number"
                    step="0.1"
                    value={newEntry.bodyFat}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, bodyFat: e.target.value }))}
                    placeholder="18.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="chest">Chest (cm)</Label>
                  <Input
                    id="chest"
                    type="number"
                    step="0.1"
                    value={newEntry.chest}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, chest: e.target.value }))}
                    placeholder="102"
                  />
                </div>
                <div>
                  <Label htmlFor="waist">Waist (cm)</Label>
                  <Input
                    id="waist"
                    type="number"
                    step="0.1"
                    value={newEntry.waist}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, waist: e.target.value }))}
                    placeholder="82"
                  />
                </div>
                <div>
                  <Label htmlFor="arms">Arms (cm)</Label>
                  <Input
                    id="arms"
                    type="number"
                    step="0.1"
                    value={newEntry.arms}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, arms: e.target.value }))}
                    placeholder="32"
                  />
                </div>
                <div>
                  <Label htmlFor="thighs">Thighs (cm)</Label>
                  <Input
                    id="thighs"
                    type="number"
                    step="0.1"
                    value={newEntry.thighs}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, thighs: e.target.value }))}
                    placeholder="55"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newEntry.notes}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="How are you feeling? Any changes in diet or routine?"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddEntry} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Entry'}
                </Button>
                <Button variant="outline" onClick={() => setShowAddEntry(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Progress History */}
      <Card>
        <CardHeader>
          <CardTitle>Progress History</CardTitle>
          <CardDescription>Your measurement history and trends</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {progressEntries.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No progress entries yet. Start tracking your measurements!</p>
              </div>
            ) : (
              progressEntries.map((entry, index) => (
                <div key={entry.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="font-medium">{new Date(entry.date).toLocaleDateString()}</span>
                      {index === 0 && (
                        <Badge variant="secondary">Latest</Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                    {entry.weight && (
                      <div>
                        <p className="text-sm text-gray-600">Weight</p>
                        <p className="font-semibold">{entry.weight} kg</p>
                      </div>
                    )}
                    {entry.bodyFat && (
                      <div>
                        <p className="text-sm text-gray-600">Body Fat</p>
                        <p className="font-semibold">{entry.bodyFat}%</p>
                      </div>
                    )}
                    {entry.measurements?.chest && (
                      <div>
                        <p className="text-sm text-gray-600">Chest</p>
                        <p className="font-semibold">{entry.measurements.chest} cm</p>
                      </div>
                    )}
                    {entry.measurements?.waist && (
                      <div>
                        <p className="text-sm text-gray-600">Waist</p>
                        <p className="font-semibold">{entry.measurements.waist} cm</p>
                      </div>
                    )}
                  </div>

                  {entry.notes && (
                    <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                      <strong>Notes:</strong> {entry.notes}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}