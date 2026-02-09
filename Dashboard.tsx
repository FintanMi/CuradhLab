import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiActivity, FiVideo, FiCheckCircle } from 'react-icons/fi'
import { useAppStore } from '../context/store'
import { analysisAPI, videoAPI } from '../services/api'

const Dashboard: React.FC = () => {
  const { sessions, videos, setSessions, setVideos, loading, setLoading, error, setError } = useAppStore()

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const [sessionsRes, videosRes] = await Promise.all([
          analysisAPI.list(10),
          videoAPI.list(10),
        ])
        setSessions(sessionsRes.data.sessions)
        setVideos(videosRes.data.videos)
      } catch (err) {
        setError('Failed to load dashboard data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [setSessions, setVideos, setLoading, setError])

  const completedSessions = sessions.filter((s) => s.status === 'completed').length
  const totalVideos = videos.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome to the Sports Biomechanics Analysis Platform</p>
        </div>
        <Link
          to="/upload"
          className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium"
        >
          <FiVideo size={20} />
          <span>Upload Video</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Videos</p>
              <p className="text-3xl font-bold mt-2">{totalVideos}</p>
            </div>
            <FiVideo size={32} className="text-blue-400" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Completed Analyses</p>
              <p className="text-3xl font-bold mt-2">{completedSessions}</p>
            </div>
            <FiCheckCircle size={32} className="text-green-400" />
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Processing</p>
              <p className="text-3xl font-bold mt-2">{sessions.filter((s) => s.status === 'processing').length}</p>
            </div>
            <FiActivity size={32} className="text-yellow-400" />
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-700">
          <h2 className="text-xl font-bold">Recent Analysis Sessions</h2>
        </div>

        {loading ? (
          <div className="px-6 py-8 text-center text-gray-400">Loading...</div>
        ) : error ? (
          <div className="px-6 py-8 text-center text-red-400">{error}</div>
        ) : sessions.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-400">
            <p>No analysis sessions yet</p>
            <Link to="/upload" className="text-blue-400 hover:text-blue-300 mt-2 inline-block">
              Upload a video to get started →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium">Model</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Processing Time</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Created</th>
                  <th className="px-6 py-3 text-left text-sm font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 text-sm">{session.model_name}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          session.status === 'completed'
                            ? 'bg-green-900 text-green-200'
                            : session.status === 'processing'
                            ? 'bg-yellow-900 text-yellow-200'
                            : 'bg-gray-700 text-gray-200'
                        }`}
                      >
                        {session.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {session.processing_time_seconds ? `${session.processing_time_seconds.toFixed(2)}s` : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(session.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <Link
                        to={`/analysis/${session.id}`}
                        className="text-blue-400 hover:text-blue-300 flex items-center space-x-1"
                      >
                        <span>View</span>
                        <FiArrowRight size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
