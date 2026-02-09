import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { FiUploadCloud, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { useAppStore } from '../context/store'
import { videoAPI, analysisAPI } from '../services/api'

const VideoUpload: React.FC = () => {
  const { addVideo, addSession, setLoading, setError, error } = useAppStore()
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState('yolov11m-pose')

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return

      const file = acceptedFiles[0]
      setError(null)
      setLoading(true)

      try {
        // Upload video
        const videoRes = await videoAPI.upload(file)
        const video = videoRes.data
        addVideo(video)
        setUploadedFile(video.id)

        // Start analysis
        const analysisRes = await analysisAPI.start(video.id, selectedModel)
        const session = analysisRes.data
        addSession(session)

        setUploadProgress(100)
      } catch (err) {
        setError('Failed to upload video or start analysis')
        console.error(err)
      } finally {
        setLoading(false)
      }
    },
    [addVideo, addSession, setLoading, setError, selectedModel]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.flv', '.wmv'],
    },
    maxSize: 5 * 1024 * 1024 * 1024, // 5GB
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Upload Video</h1>
        <p className="text-gray-400 mt-1">Upload a training video for biomechanical analysis</p>
      </div>

      {/* Model Selection */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <label className="block text-sm font-medium mb-3">Pose Estimation Model</label>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
        >
          <option value="yolov11m-pose">YOLO11 Medium (Recommended)</option>
          <option value="yolov11s-pose">YOLO11 Small (Faster)</option>
          <option value="yolov11l-pose">YOLO11 Large (More Accurate)</option>
          <option value="mediapipe-pose">MediaPipe Pose</option>
        </select>
      </div>

      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-500 bg-opacity-10'
            : 'border-gray-600 hover:border-gray-500 bg-gray-800'
        }`}
      >
        <input {...getInputProps()} />
        <FiUploadCloud size={48} className="mx-auto text-blue-400 mb-4" />
        {isDragActive ? (
          <p className="text-lg font-medium">Drop the video here...</p>
        ) : (
          <>
            <p className="text-lg font-medium">Drag and drop your video here</p>
            <p className="text-gray-400 text-sm mt-2">or click to select a file</p>
            <p className="text-gray-500 text-xs mt-4">
              Supported formats: MP4, MOV, AVI, MKV, FLV, WMV (Max 5GB)
            </p>
          </>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded-lg p-4 flex items-start space-x-3">
          <FiAlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-200">Error</p>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Upload Progress */}
      {uploadedFile && uploadProgress === 100 && (
        <div className="bg-green-900 bg-opacity-20 border border-green-700 rounded-lg p-4 flex items-start space-x-3">
          <FiCheckCircle size={20} className="text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-green-200">Upload Successful</p>
            <p className="text-green-300 text-sm">
              Your video has been uploaded and analysis has started. You can view the results in the dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Information */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 space-y-4">
        <h3 className="font-bold text-lg">What happens next?</h3>
        <ol className="space-y-2 text-sm text-gray-300">
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
              1
            </span>
            <span>Your video will be processed using the selected pose estimation model</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
              2
            </span>
            <span>Keypoints will be extracted for each frame</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
              3
            </span>
            <span>Kinematic metrics (angles, velocities) will be computed</span>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
              4
            </span>
            <span>Results will be available for visualization and analysis</span>
          </li>
        </ol>
      </div>
    </div>
  )
}

export default VideoUpload
