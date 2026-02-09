import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { FiRefreshCw, FiDownload } from 'react-icons/fi'
import { useAppStore } from '../context/store'
import { analysisAPI } from '../services/api'

interface MetricData {
  timestamp: number
  value: number
  unit: string
}

const AnalysisDetail: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { setLoading, setError, error } = useAppStore()
  const [session, setSession] = useState<any>(null)
  const [metrics, setMetrics] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'metrics' | 'events' | 'keypoints'>('metrics')

  useEffect(() => {
    const loadAnalysisData = async () => {
      if (!sessionId) return

      setLoading(true)
      try {
        const [sessionRes, metricsRes, eventsRes] = await Promise.all([
          analysisAPI.getStatus(sessionId),
          analysisAPI.getMetrics(sessionId),
          analysisAPI.getEvents(sessionId),
        ])

        setSession(sessionRes.data)
        setMetrics(metricsRes.data.metrics)
        setEvents(eventsRes.data.events)
      } catch (err) {
        setError('Failed to load analysis data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadAnalysisData()
    const interval = setInterval(loadAnalysisData, 5000) // Poll every 5 seconds

    return () => clearInterval(interval)
  }, [sessionId, setLoading, setError])

  if (!session) {
    return <div className="text-center py-8">Loading analysis data...</div>
  }

  // Group metrics by name for visualization
  const metricsByName = metrics.reduce((acc: any, metric: any) => {
    if (!acc[metric.metric_name]) {
      acc[metric.metric_name] = []
    }
    acc[metric.metric_name].push({
      timestamp: metric.timestamp,
      value: metric.value,
    })
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analysis Results</h1>
          <p className="text-gray-400 mt-1">Session ID: {sessionId}</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
          >
            <FiRefreshCw size={18} />
            <span>Refresh</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
            <FiDownload size={18} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-gray-400 text-sm">Status</p>
          <p className="text-xl font-bold mt-2 capitalize">{session.status}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-gray-400 text-sm">Model</p>
          <p className="text-xl font-bold mt-2">{session.model_name}</p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-gray-400 text-sm">Processing Time</p>
          <p className="text-xl font-bold mt-2">
            {session.processing_time_seconds ? `${session.processing_time_seconds.toFixed(2)}s` : '-'}
          </p>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <p className="text-gray-400 text-sm">Total Frames</p>
          <p className="text-xl font-bold mt-2">{session.total_frames || '-'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-700 flex space-x-6">
        {(['metrics', 'events', 'keypoints'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        {activeTab === 'metrics' && (
          <div className="space-y-6">
            {Object.entries(metricsByName).map(([metricName, data]: [string, any]) => (
              <div key={metricName} className="space-y-2">
                <h3 className="font-bold text-lg capitalize">{metricName.replace(/_/g, ' ')}</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis
                      dataKey="timestamp"
                      stroke="#888"
                      label={{ value: 'Time (s)', position: 'insideBottomRight', offset: -5 }}
                    />
                    <YAxis stroke="#888" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #444' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-3">
            {events.length === 0 ? (
              <p className="text-gray-400">No events detected</p>
            ) : (
              events.map((event, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                  <div>
                    <p className="font-medium capitalize">{event.event_type.replace(/_/g, ' ')}</p>
                    <p className="text-sm text-gray-400">Frame {event.frame_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{event.timestamp.toFixed(2)}s</p>
                    <p className="text-xs text-gray-400">Confidence: {(event.confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'keypoints' && (
          <div className="space-y-3">
            <p className="text-gray-400">Keypoint visualization and detailed data</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                'nose',
                'left_shoulder',
                'right_shoulder',
                'left_elbow',
                'right_elbow',
                'left_hip',
                'right_hip',
                'left_knee',
              ].map((kp) => (
                <div key={kp} className="p-3 bg-gray-700 rounded-lg text-center">
                  <p className="text-sm font-medium capitalize">{kp.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-400 mt-1">Tracking data available</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalysisDetail
