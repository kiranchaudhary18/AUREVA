import { useRef, useState } from 'react'
import { AlertCircle, ImagePlus, Upload } from 'lucide-react'
import { ACCEPTED_ROOM_IMAGE_EXTENSIONS } from '../../utils/roomImageUtils'

export function RoomImageUploader({
  onSelectFile,
  error = '',
  isProcessing = false,
  localProgress = 0,
}) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (fileList) => {
    const file = fileList?.[0]
    if (file) {
      onSelectFile(file)
    }
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)
    handleFiles(event.dataTransfer?.files)
  }

  const handleChange = (event) => {
    handleFiles(event.target.files)
    // Reset input value so re-selecting the exact same file still triggers onChange
    event.target.value = ''
  }

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        aria-label="Upload your room photo"
        className={`flex min-h-[380px] cursor-pointer flex-col items-center justify-center border border-dashed px-6 py-12 text-center transition-colors duration-300 sm:min-h-[440px] sm:px-10 ${
          isDragging
            ? 'border-deep-walnut bg-beige/55'
            : error
              ? 'border-deep-walnut/65 bg-beige/25 hover:border-deep-walnut'
              : 'border-charcoal/25 bg-cream hover:border-walnut hover:bg-beige/25'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_ROOM_IMAGE_EXTENSIONS}
          onChange={handleChange}
          className="sr-only"
          aria-hidden="true"
        />

        <div className="flex h-16 w-16 items-center justify-center border border-walnut/40 bg-beige/40 text-deep-walnut">
          {isDragging ? (
            <Upload className="h-7 w-7" strokeWidth={1.3} />
          ) : (
            <ImagePlus className="h-7 w-7" strokeWidth={1.3} />
          )}
        </div>

        <h3 className="mt-6 font-serif text-[1.9rem] font-normal text-charcoal">
          {isDragging ? 'Drop Your Photo Here' : 'Upload Your Room'}
        </h3>
        <p className="mt-2.5 max-w-sm font-sans text-[14px] leading-relaxed text-charcoal/72">
          Choose a photo of the space you want to transform. Drag and drop or
          select a file from your device.
        </p>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            inputRef.current?.click()
          }}
          className="mt-7 inline-flex cursor-pointer items-center gap-2 bg-charcoal px-7 py-3 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-300 hover:bg-deep-walnut"
        >
          <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Upload Room Photo</span>
        </button>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-sans text-[11px] uppercase tracking-[0.14em] text-charcoal/58">
          <span>Supported: JPG, PNG, WebP</span>
          <span aria-hidden="true">&bull;</span>
          <span>Maximum size: 5 MB</span>
        </div>

        {isProcessing && (
          <div className="mt-6 w-full max-w-xs" aria-live="polite">
            <div className="flex justify-between font-sans text-[10.5px] uppercase tracking-[0.14em] text-deep-walnut">
              <span>Preparing local preview...</span>
              <span>{localProgress}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden bg-beige">
              <div
                style={{ width: `${localProgress}%` }}
                className="h-full bg-deep-walnut transition-all duration-150"
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 border border-deep-walnut/45 bg-beige/50 px-4 py-3 font-sans text-[13px] text-deep-walnut"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
