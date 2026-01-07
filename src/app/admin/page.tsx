import { type Metadata } from 'next'
import { PipelineFlow } from '@/features/extraction/components/PipelineFlow'

export const metadata: Metadata = {
  title: 'Upload Project - Admin',
  description: 'Transform your project README into beautifully formatted portfolio content using AI-powered extraction',
}

export default function AdminUploadPage() {
  return <PipelineFlow />
}