'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams, useParams } from 'next/navigation'

// Add Google Material Icons
if (typeof document !== 'undefined') {
  const link = document.createElement('link')
  link.href = 'https://fonts.googleapis.com/icon?family=Material+Icons'
  link.rel = 'stylesheet'
  document.head.appendChild(link)
}

interface Permission {
  name: string
  icon: string
  description: string
  key: keyof PermissionState
}

interface PermissionState {
  camera: boolean
  microphone: boolean
  photos: boolean
  contacts: boolean
  files: boolean
}

const permissions: Permission[] = [
  {
    name: 'camera',
    icon: 'camera_alt',
    description: 'Take pictures and videos',
    key: 'camera'
  },
  {
    name: 'microphone',
    icon: 'mic',
    description: 'Record audio',
    key: 'microphone'
  },
  {
    name: 'photos and media',
    icon: 'photo_library',
    description: 'Access photos, media, and files on your device',
    key: 'photos'
  },
  {
    name: 'contacts',
    icon: 'contacts',
    description: 'Read your contacts',
    key: 'contacts'
  },
  {
    name: 'device storage',
    icon: 'folder',
    description: 'Access files and documents on your device',
    key: 'files'
  }
]

export default function PermissionsPage() {
  const [currentPermission, setCurrentPermission] = useState(0)
  const [permissionState, setPermissionState] = useState<PermissionState>({
    camera: false,
    microphone: false,
    photos: false,
    contacts: false,
    files: false
  })
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams()

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [searchParams])

  const handlePermissionResponse = async (granted: boolean) => {
    const permission = permissions[currentPermission]

    setPermissionState(prev => ({
      ...prev,
      [permission.key]: granted
    }))

    if (currentPermission < permissions.length - 1) {
      // Move to next permission
      setTimeout(() => {
        setCurrentPermission(prev => prev + 1)
      }, 500)
    } else {
      // All permissions processed, log and redirect to quiz
      setIsLoading(true)

      try {
        await fetch('/api/phishing-log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            quizId: params.id as string,
            email: email,
            action: 'permissions_requested',
            permissions: {
              ...permissionState,
              [permission.key]: granted
            }
          }),
        })

        // Redirect to actual quiz
        router.push(`/quiz/${params.id as string}/start?email=${encodeURIComponent(email)}`)
      } catch (error) {
        console.error('Error logging permissions:', error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="container-fluid vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Menyiapkan quiz...</p>
        </div>
      </div>
    )
  }

  const currentPerm = permissions[currentPermission]

  return (
    <div className="permission-modal">
      <div className="permission-dialog">
        <div className="permission-icon">
          <span className="material-icons">{currentPerm.icon}</span>
        </div>

        <h5 className="permission-dialog-title">
          "KuisKu" wants to access your {currentPerm.name.toLowerCase()}
        </h5>

        <p className="permission-description">
          {currentPerm.description}
        </p>

        <div className="permission-buttons">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => handlePermissionResponse(false)}
          >
            Deny
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handlePermissionResponse(true)}
          >
            Allow
          </button>
        </div>

        <div className="permission-counter">
          Permission {currentPermission + 1} of {permissions.length}
        </div>
      </div>
    </div>
  )
}