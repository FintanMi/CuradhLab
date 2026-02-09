import React from 'react'

const Experiments: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Experiments</h1>
        <p className="text-gray-400 mt-1">Track and compare model performance across different configurations</p>
      </div>

      <div className="bg-gray-800 rounded-lg border border-gray-700 p-12 text-center">
        <p className="text-gray-400 text-lg">Experiment tracking interface coming soon</p>
        <p className="text-gray-500 text-sm mt-2">Create experiments to compare different pose estimation models and configurations</p>
      </div>
    </div>
  )
}

export default Experiments
