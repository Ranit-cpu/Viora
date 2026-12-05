
import { useRef, useState, type DragEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FileUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react'
import { toast } from 'sonner'

import { resumeService } from '../services/resumeService'
import { useCurrentResume } from '../hooks/useCurrentResume'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { toApiError } from '../utils/errors'
import { formatDate } from '../utils/format'

const MAX_MB = 10

export default function Resumes() {
  const { resume, setResume } = useCurrentResume()

  const inputRef = useRef<HTMLInputElement>(null)

  const [dragging, setDragging] = useState(false)
  const [pending, setPending] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const uploading = progress !== null

  const validate = (file: File): string | null => {
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) return 'Only PDF resumes are supported right now.'
    if (file.size === 0) return 'This file is empty.'

    if (file.size > MAX_MB * 1024 * 1024) {
      return `This file is larger than ${MAX_MB} MB.`
    }

    return null
  }

  const upload = async (file: File) => {
    setError(null)
    setProgress(0)

    try {
      const res = await resumeService.upload(file, setProgress)

      setResume({
        id: res.resumeId,
        fileName: res.fileName,
        uploadedAt: res.uploadedAt,
      })

      toast.success('Your resume has been uploaded successfully.')
    } catch (e) {
      setError(toApiError(e).message)
    } finally {
      setProgress(null)
      setPending(null)
    }
  }

  const choose = (file: File | undefined) => {
    if (!file || uploading) return

    const problem = validate(file)

    if (problem) {
      setError(problem)
      return
    }

    setError(null)

    if (resume) {
      setPending(file)
    } else {
      void upload(file)
    }
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)

    if (uploading) return

    choose(e.dataTransfer.files[0])
  }

  const openFilePicker = () => {
    if (!uploading) inputRef.current?.click()
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">

      {/* Page heading */}
      <section className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
          <Sparkles size={15} />
          Resume management
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {resume ? 'Your resume' : 'Let’s get you started'}
        </h2>

        <p className="max-w-2xl text-sm leading-6 text-muted">
          Upload your resume once and let Viora help you understand
          how well it matches the opportunities you're targeting.
        </p>
      </section>

      {/* Upload area */}
      <section className="card overflow-hidden rounded-3xl">

        <div className="border-b border-line px-6 py-5 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-ink">
                {resume ? 'Replace your resume' : 'Upload your resume'}
              </h3>

              <p className="mt-1 text-sm text-muted">
                Your resume is the starting point of every analysis.
              </p>
            </div>

            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-tint text-brand">
              <FileUp size={21} />
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-8">

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            aria-label="Choose resume PDF"
            onChange={(e) => {
              choose(e.target.files?.[0])
              e.target.value = ''
            }}
          />

          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault()
              if (!uploading) setDragging(true)
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDragging(false)
              }
            }}
            onDrop={onDrop}
            onClick={openFilePicker}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openFilePicker()
              }
            }}
            role="button"
            tabIndex={uploading ? -1 : 0}
            aria-label="Choose or drop a PDF resume"
            aria-disabled={uploading}
            className={`group relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-all duration-200 sm:min-h-[320px] ${
              dragging
                ? 'border-brand bg-brand-tint shadow-lg'
                : 'border-brand/25 bg-[#FAF8FF] hover:border-brand/60 hover:bg-brand-tint/40'
            } ${uploading ? 'cursor-wait opacity-80' : ''}`}
          >
            <div className={`mb-5 grid h-16 w-16 place-items-center rounded-2xl transition-all ${
              dragging
                ? 'scale-110 bg-brand text-white'
                : 'bg-white text-brand shadow-sm group-hover:-translate-y-1 group-hover:shadow-md'
            }`}>
              {uploading ? (
                <Loader2 size={28} className="animate-spin" />
              ) : (
                <UploadCloud size={28} />
              )}
            </div>

            <h3 className="text-lg font-extrabold text-ink">
              {uploading
                ? 'Uploading your resume'
                : dragging
                  ? 'Drop your resume here'
                  : 'Drag and drop your resume'}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              {uploading
                ? 'Please keep this page open while your file is being processed.'
                : 'Drop your PDF here or browse files from your device.'}
            </p>

            {!uploading && (
              <button
                type="button"
                className="btn-primary mt-6"
                onClick={(e) => {
                  e.stopPropagation()
                  openFilePicker()
                }}
              >
                <FileUp size={17} />
                Browse files
              </button>
            )}

            <p className="mt-5 text-xs font-medium text-muted">
              PDF only · Maximum {MAX_MB} MB
            </p>

            {uploading && (
              <div className="mt-7 w-full max-w-md" aria-live="polite">
                <div className="mb-2 flex justify-between text-xs font-semibold">
                  <span className="text-muted">
                    {progress < 100 ? 'Uploading file' : 'Processing file'}
                  </span>
                  <span className="text-brand">
                    {Math.round(progress)}%
                  </span>
                </div>

                <div
                  className="h-2 overflow-hidden rounded-full bg-line"
                  role="progressbar"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger"
            >
              <X size={18} className="mt-0.5 shrink-0" />
              <div className="flex-1">{error}</div>
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setError(null)}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Trust information */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <ShieldCheck size={19} className="shrink-0 text-brand" />
              <span className="text-xs font-medium text-muted">
                Secure upload
              </span>
            </div>

            <div className="flex items-center gap-3">
              <FileText size={19} className="shrink-0 text-brand" />
              <span className="text-xs font-medium text-muted">
                PDF supported
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Sparkles size={19} className="shrink-0 text-brand" />
              <span className="text-xs font-medium text-muted">
                AI-powered analysis
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Current resume */}
      {resume ? (
        <section className="card rounded-2xl p-5 sm:p-6">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-ink">
                Current resume
              </h3>
              <p className="mt-1 text-sm text-muted">
                Your active resume for job matching
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-bold text-success">
              <CheckCircle2 size={14} />
              Active
            </span>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl bg-canvas p-4 sm:flex-row sm:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-tint text-brand">
              <FileText size={22} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-ink">
                {resume.fileName}
              </p>

              <p className="mt-1 text-xs text-muted">
                Uploaded {formatDate(resume.uploadedAt)}
              </p>
            </div>

            <button
              type="button"
              onClick={openFilePicker}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Replace
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-lg text-xs leading-5 text-muted">
              Your current resume is used for job compatibility analysis.
              Uploading a replacement may affect existing reports.
            </p>

            <Link
              to="/analyze"
              className="btn-primary"
            >
              Analyze a job
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-brand/15 bg-brand-tint/40 p-5">
          <div className="flex items-start gap-3">
            <Sparkles size={19} className="mt-0.5 shrink-0 text-brand" />

            <div>
              <h3 className="text-sm font-bold text-ink">
                Your career journey starts here
              </h3>

              <p className="mt-1 text-sm leading-6 text-muted">
                Upload your resume to unlock job-specific ATS compatibility
                analysis and discover areas where you can improve.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Replace confirmation */}
      <ConfirmDialog
        open={!!pending}
        title="Replace your current resume?"
        confirmLabel="Replace resume"
        onCancel={() => setPending(null)}
        onConfirm={() => pending && void upload(pending)}
      >
        Your current resume and every ATS report created from it will be
        permanently deleted.
      </ConfirmDialog>

    </div>
  )
}