"use client"

import React from "react"

import type { ReactElement } from "react"
import { useState, useCallback, useMemo, useRef } from "react"
import { Upload, Download, FileText, AlertCircle, CheckCircle, Settings, Play, LinkIcon, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import Image from "next/image"

interface ProductIdMapping {
  productNumber: string
  id: string
  name: string
}

interface EbayIdMapping {
  ebayId: string
  productId: string
  ruleId: string
}

interface ProductData {
  productNumber: string
  stock: string
  grossPrice: string
}

interface ConvertedData {
  id: string
  "price.DEFAULT.net": string
  "price.DEFAULT.gross": string
  productNumber: string
  stock: string
  "tax.id": string
  "translations.DEFAULT.name": string
}

interface SkippedProduct {
  productNumber: string
  reason: string
  data: ProductData
}

interface ProcessingStats {
  totalProducts: number
  processedProducts: number
  skippedProducts: number
  processingTime: number
  ebayMappingErrors: number
}

type ProcessingStatus = "idle" | "processing" | "complete" | "error"

interface EbayData {
  id: string
  product_id: string
  rule_id: string
  price_net: string
  price_gross: string
  quantity_start: string
  quantity_end: string
}

// Enhanced file upload component with drag and drop
const FileUploadZone = React.memo(
  ({
    file,
    onFileChange,
    accept,
    title,
    description,
    icon: Icon,
    color,
    disabled = false,
  }: {
    file: File | null
    onFileChange: (file: File | null) => void
    accept: string
    title: string
    description: string
    icon: React.ComponentType<{ className?: string }>
    color: string
    disabled?: boolean
  }) => {
    const [isDragOver, setIsDragOver] = useState(false)
    const [dragError, setDragError] = useState<string>("")
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Validate file type
    const validateFile = useCallback(
      (file: File): boolean => {
        const acceptedTypes = accept.split(",").map((type) => type.trim())
        const fileExtension = `.${file.name.split(".").pop()?.toLowerCase()}`
        return acceptedTypes.includes(fileExtension)
      },
      [accept],
    )

    const handleFileChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0] || null
        if (selectedFile && !validateFile(selectedFile)) {
          setDragError(`Ungültiger Dateityp. Erlaubt: ${accept}`)
          return
        }
        setDragError("")
        onFileChange(selectedFile)
      },
      [onFileChange, validateFile, accept],
    )

    // Drag and drop handlers
    const handleDragEnter = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (!disabled) {
          setIsDragOver(true)
        }
      },
      [disabled],
    )

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      // Only set drag over to false if we're leaving the drop zone entirely
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragOver(false)
        setDragError("")
      }
    }, [])

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      // Set the drop effect to copy
      e.dataTransfer.dropEffect = "copy"
    }, [])

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(false)

        if (disabled) return

        const files = Array.from(e.dataTransfer.files)
        if (files.length === 0) return

        const droppedFile = files[0]
        if (!validateFile(droppedFile)) {
          setDragError(`Ungültiger Dateityp. Erlaubt: ${accept}`)
          return
        }

        setDragError("")
        onFileChange(droppedFile)
      },
      [disabled, validateFile, accept, onFileChange],
    )

    const handleClick = useCallback(() => {
      if (!disabled && fileInputRef.current) {
        fileInputRef.current.click()
      }
    }, [disabled])

    const colorClasses = useMemo(
      () => ({
        blue: {
          bg: file ? "bg-green-50" : isDragOver ? "bg-blue-100" : "bg-blue-50/50 hover:bg-blue-100/70",
          border: file
            ? "border-green-400"
            : isDragOver
              ? "border-blue-500 border-solid"
              : "border-blue-300 hover:border-blue-400",
          iconBg: file ? "bg-green-100" : isDragOver ? "bg-blue-200" : "bg-blue-100",
          iconColor: file ? "text-green-600" : isDragOver ? "text-blue-700" : "text-blue-600",
          textPrimary: file ? "text-green-800" : isDragOver ? "text-blue-900" : "text-blue-800",
          textSecondary: file ? "text-green-600" : isDragOver ? "text-blue-800" : "text-blue-700",
          textTertiary: file ? "text-green-600" : isDragOver ? "text-blue-700" : "text-blue-600",
        },
        purple: {
          bg: file ? "bg-green-50" : isDragOver ? "bg-purple-100" : "bg-purple-50/50 hover:bg-purple-100/70",
          border: file
            ? "border-green-400"
            : isDragOver
              ? "border-purple-500 border-solid"
              : "border-purple-300 hover:border-purple-400",
          iconBg: file ? "bg-green-100" : isDragOver ? "bg-purple-200" : "bg-purple-100",
          iconColor: file ? "text-green-600" : isDragOver ? "text-purple-700" : "text-purple-600",
          textPrimary: file ? "text-green-800" : isDragOver ? "text-purple-900" : "text-purple-800",
          textSecondary: file ? "text-green-600" : isDragOver ? "text-purple-800" : "text-purple-700",
          textTertiary: file ? "text-green-600" : isDragOver ? "text-purple-700" : "text-purple-600",
        },
        orange: {
          bg: file ? "bg-green-50" : isDragOver ? "bg-orange-100" : "bg-orange-50/50 hover:bg-orange-100/70",
          border: file
            ? "border-green-400"
            : isDragOver
              ? "border-orange-500 border-solid"
              : "border-orange-300 hover:border-orange-400",
          iconBg: file ? "bg-green-100" : isDragOver ? "bg-orange-200" : "bg-orange-100",
          iconColor: file ? "text-green-600" : isDragOver ? "text-orange-700" : "text-orange-600",
          textPrimary: file ? "text-green-800" : isDragOver ? "text-orange-900" : "text-orange-800",
          textSecondary: file ? "text-green-600" : isDragOver ? "text-orange-800" : "text-orange-700",
          textTertiary: file ? "text-green-600" : isDragOver ? "text-orange-700" : "text-orange-600",
        },
      }),
      [file, isDragOver],
    )

    const classes = colorClasses[color as keyof typeof colorClasses]

    return (
      <div className="relative">
        <Input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 sr-only"
          disabled={disabled}
          tabIndex={-1}
          style={{ display: "none" }}
        />
        <div
          className={`
          border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer
          ${classes.bg} ${classes.border}
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          ${isDragOver ? "scale-105 shadow-lg" : ""}
        `}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleClick}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !disabled) {
              e.preventDefault()
              handleClick()
            }
          }}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-2xl transition-all duration-300 ${classes.iconBg}`}>
              {file ? (
                <CheckCircle className={`h-12 w-12 ${classes.iconColor}`} />
              ) : (
                <Icon className={`h-12 w-12 ${classes.iconColor} ${isDragOver ? "animate-bounce" : ""}`} />
              )}
            </div>

            {file ? (
              <div className="space-y-2">
                <p className={`font-inter-tight font-semibold text-lg ${classes.textPrimary}`}>{file.name}</p>
                <p className={`font-inter-tight ${classes.textSecondary}`}>{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="space-y-2">
                <p className={`font-inter-tight font-semibold text-lg ${classes.textPrimary}`}>
                  {isDragOver ? "Datei hier ablegen" : title}
                </p>
                <p className={`font-inter-tight ${classes.textSecondary}`}>
                  {isDragOver
                    ? "Lassen Sie die Datei los, um sie hochzuladen"
                    : "Datei hier ablegen oder klicken zum Auswählen"}
                </p>
                <p className={`font-inter-tight text-sm ${classes.textTertiary}`}>{description}</p>
              </div>
            )}

            {dragError && (
              <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm font-inter-tight">{dragError}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  },
)

FileUploadZone.displayName = "FileUploadZone"

// Enhanced Download Button Component with Animation
const DownloadButton = React.memo(
  ({
    onClick,
    children,
    variant = "default",
    className = "",
    disabled = false,
  }: {
    onClick: () => void
    children: React.ReactNode
    variant?: "default" | "outline"
    className?: string
    disabled?: boolean
  }) => {
    const [isDownloaded, setIsDownloaded] = useState(false)
    const [isAnimating, setIsAnimating] = useState(false)

    const handleClick = useCallback(async () => {
      if (disabled || isAnimating) return

      setIsAnimating(true)

      // Start the download
      onClick()

      // Show success animation after a brief delay
      setTimeout(() => {
        setIsDownloaded(true)
        setIsAnimating(false)

        // Reset after 3 seconds
        setTimeout(() => {
          setIsDownloaded(false)
        }, 3000)
      }, 500)
    }, [onClick, disabled, isAnimating])

    const baseClasses =
      "w-full h-16 font-inter-tight font-medium rounded-xl transition-all duration-500 flex items-center justify-between px-6 relative overflow-hidden"

    const variantClasses = useMemo(() => {
      if (isDownloaded) {
        return "bg-green-600 text-white border-2 border-green-600 shadow-lg transform scale-105"
      }

      if (isAnimating) {
        return "bg-blue-600 text-white border-2 border-blue-600 shadow-md transform scale-102"
      }

      if (variant === "outline") {
        return "bg-transparent border-2 border-orange-300 text-orange-700 hover:bg-orange-50 hover:border-orange-400 hover:shadow-md"
      }

      return "bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-600 hover:shadow-lg hover:transform hover:scale-102"
    }, [variant, isDownloaded, isAnimating])

    return (
      <button
        onClick={handleClick}
        disabled={disabled || isAnimating}
        className={`${baseClasses} ${variantClasses} ${className} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            {isDownloaded ? (
              <div className="animate-bounce">
                <Check className="h-6 w-6" />
              </div>
            ) : isAnimating ? (
              <div className="animate-spin">
                <Download className="h-6 w-6" />
              </div>
            ) : (
              <Download className="h-6 w-6" />
            )}
          </div>
          <span className="text-lg">{children}</span>
        </div>

        {isDownloaded && (
          <div className="absolute right-4">
            <div className="animate-pulse">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        )}

        {/* Success animation overlay */}
        {isDownloaded && <div className="absolute inset-0 bg-green-500 opacity-20 animate-pulse"></div>}
      </button>
    )
  },
)

DownloadButton.displayName = "DownloadButton"

export default function CsvProcessor(): ReactElement {
  const [idMappingFile, setIdMappingFile] = useState<File | null>(null)
  const [ebayIdMappingFile, setEbayIdMappingFile] = useState<File | null>(null)
  const [productDataFile, setProductDataFile] = useState<File | null>(null)
  const [convertedData, setConvertedData] = useState<ConvertedData[]>([])
  const [skippedProducts, setSkippedProducts] = useState<SkippedProduct[]>([])
  const [taxRate, setTaxRate] = useState<number>(19)
  const [webshopMarkup, setWebshopMarkup] = useState<number>(3)
  const [ebayMarkup, setEbayMarkup] = useState<number>(15)
  const [defaultTaxId, setDefaultTaxId] = useState<string>("019222b56ce7711fae121f1ebceb2e6d")
  const [defaultName, setDefaultName] = useState<string>("")
  const [defaultRuleId, setDefaultRuleId] = useState<string>("019368ddc016730fbbd13c162aca17cc")
  const [error, setError] = useState<string>("")
  const [status, setStatus] = useState<ProcessingStatus>("idle")
  const [progress, setProgress] = useState<number>(0)
  const [stats, setStats] = useState<ProcessingStats>({
    totalProducts: 0,
    processedProducts: 0,
    skippedProducts: 0,
    processingTime: 0,
    ebayMappingErrors: 0,
  })
  const [ebayData, setEbayData] = useState<EbayData[]>([])

  const processingStartTime = useRef<number>(0)

  // Prevent default drag and drop behavior on the entire document
  React.useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
    }

    document.addEventListener("dragover", handleDragOver)
    document.addEventListener("drop", handleDrop)

    return () => {
      document.removeEventListener("dragover", handleDragOver)
      document.removeEventListener("drop", handleDrop)
    }
  }, [])

  // Optimized number parsing
  const parseGermanNumber = useCallback((value: string): number => {
    return Number.parseFloat(value.replace(",", "."))
  }, [])

  const formatNumber = useCallback((value: number): string => {
    return value.toFixed(2)
  }, [])

  // Calculate net price from gross price using tax rate
  const calculateNetPrice = useCallback((grossPrice: number, taxRate: number): number => {
    return grossPrice / (1 + taxRate / 100)
  }, [])

  // Parse ID mapping file (ID;ProductNumber;Name) with proper CSV parsing
  const parseIdMappingFile = useCallback(async (file: File): Promise<ProductIdMapping[]> => {
    const text = await file.text()
    const lines = text.split("\n").filter((line) => line.trim() !== "")
    const mappings: ProductIdMapping[] = []

    // Helper function to parse CSV line with proper quote handling
    const parseCsvLine = (line: string, delimiter = ";"): string[] => {
      const result: string[] = []
      let current = ""
      let inQuotes = false
      let i = 0

      while (i < line.length) {
        const char = line[i]
        const nextChar = line[i + 1]

        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            // Escaped quote inside quoted field
            current += '"'
            i += 2
            continue
          } else {
            // Toggle quote state
            inQuotes = !inQuotes
            i++
            continue
          }
        }

        if (char === delimiter && !inQuotes) {
          // Field separator outside of quotes
          result.push(current.trim())
          current = ""
          i++
          continue
        }

        // Regular character
        current += char
        i++
      }

      // Add the last field
      result.push(current.trim())
      return result
    }

    for (let i = 1; i < lines.length; i++) {
      // Skip header
      const columns = parseCsvLine(lines[i])

      if (columns.length >= 3) {
        const id = columns[0]?.trim()
        const productNumber = columns[1]?.trim()
        let name = columns[2]?.trim()

        // Remove surrounding quotes if present
        if (name && name.startsWith('"') && name.endsWith('"')) {
          name = name.slice(1, -1)
          // Unescape double quotes
          name = name.replace(/""/g, '"')
        }

        if (id && productNumber && name) {
          mappings.push({ id, productNumber, name })
        }
      } else if (columns.length >= 2) {
        // Fallback for old format without name
        const id = columns[0]?.trim()
        const productNumber = columns[1]?.trim()
        if (id && productNumber) {
          mappings.push({ id, productNumber, name: productNumber })
        }
      }
    }

    console.log(`Parsed ${mappings.length} ID mappings from file`)
    // Log first few entries to verify parsing
    if (mappings.length > 0) {
      console.log(
        "Sample parsed mappings:",
        mappings.slice(0, 3).map((m) => ({
          id: m.id.slice(0, 8) + "...",
          productNumber: m.productNumber,
          name: m.name,
        })),
      )
    }

    return mappings
  }, [])

  // Parse eBay ID mapping file (id;product_id;rule_id) with proper CSV parsing
  const parseEbayIdMappingFile = useCallback(
    async (file: File): Promise<EbayIdMapping[]> => {
      const text = await file.text()
      const lines = text.split("\n").filter((line) => line.trim() !== "")
      const mappings: EbayIdMapping[] = []

      // Helper function to parse CSV line with proper quote handling
      const parseCsvLine = (line: string, delimiter = ";"): string[] => {
        const result: string[] = []
        let current = ""
        let inQuotes = false
        let i = 0

        while (i < line.length) {
          const char = line[i]
          const nextChar = line[i + 1]

          if (char === '"') {
            if (inQuotes && nextChar === '"') {
              // Escaped quote inside quoted field
              current += '"'
              i += 2
              continue
            } else {
              // Toggle quote state
              inQuotes = !inQuotes
              i++
              continue
            }
          }

          if (char === delimiter && !inQuotes) {
            // Field separator outside of quotes
            result.push(current.trim())
            current = ""
            i++
            continue
          }

          // Regular character
          current += char
          i++
        }

        // Add the last field
        result.push(current.trim())
        return result
      }

      for (let i = 1; i < lines.length; i++) {
        // Skip header
        const columns = parseCsvLine(lines[i])

        if (columns.length >= 3) {
          // New format with rule_id: id;product_id;rule_id
          let ebayId = columns[0]?.trim()
          let productId = columns[1]?.trim()
          let ruleId = columns[2]?.trim()

          // Remove surrounding quotes if present
          if (ebayId && ebayId.startsWith('"') && ebayId.endsWith('"')) {
            ebayId = ebayId.slice(1, -1).replace(/""/g, '"')
          }
          if (productId && productId.startsWith('"') && productId.endsWith('"')) {
            productId = productId.slice(1, -1).replace(/""/g, '"')
          }
          if (ruleId && ruleId.startsWith('"') && ruleId.endsWith('"')) {
            ruleId = ruleId.slice(1, -1).replace(/""/g, '"')
          }

          if (ebayId && productId && ruleId) {
            mappings.push({ ebayId, productId, ruleId })
          }
        } else if (columns.length >= 2) {
          // Legacy format without rule_id: id;product_id
          let ebayId = columns[0]?.trim()
          let productId = columns[1]?.trim()

          // Remove surrounding quotes if present
          if (ebayId && ebayId.startsWith('"') && ebayId.endsWith('"')) {
            ebayId = ebayId.slice(1, -1).replace(/""/g, '"')
          }
          if (productId && productId.startsWith('"') && productId.endsWith('"')) {
            productId = productId.slice(1, -1).replace(/""/g, '"')
          }

          if (ebayId && productId) {
            // Use default rule_id for legacy format
            mappings.push({ ebayId, productId, ruleId: defaultRuleId })
          }
        }
      }

      console.log(`Parsed ${mappings.length} eBay ID mappings from file`)
      // Log first few entries to verify parsing
      if (mappings.length > 0) {
        console.log(
          "Sample eBay mappings:",
          mappings.slice(0, 3).map((m) => ({
            ebayId: m.ebayId.slice(0, 8) + "...",
            productId: m.productId.slice(0, 8) + "...",
            ruleId: m.ruleId.slice(0, 8) + "...",
          })),
        )
      }

      return mappings
    },
    [defaultRuleId],
  )

  const parseProductDataFile = useCallback(async (file: File): Promise<ProductData[]> => {
    const text = await file.text()
    const lines = text.split("\n").filter((line) => line.trim() !== "")
    const products: ProductData[] = []

    for (let i = 1; i < lines.length; i++) {
      // Skip header
      const columns = lines[i].split("\t")
      if (columns.length >= 3) {
        const productNumber = columns[0]?.trim() || ""
        const stock = columns[1]?.trim() || "0"
        const grossPrice = columns[2]?.trim() || "0" // This is now gross price

        if (productNumber) {
          products.push({ productNumber, stock, grossPrice })
        }
      }
    }

    return products
  }, [])

  // Updated data processing with enhanced eBay mapping
  const processData = useCallback(async () => {
    if (!idMappingFile || !productDataFile) {
      setError("Bitte laden Sie mindestens die ID-Mapping CSV und Produktdaten TXT hoch")
      return
    }

    setStatus("processing")
    setProgress(0)
    setError("")
    processingStartTime.current = Date.now()

    try {
      // Parse files concurrently for better performance
      const parsePromises = [parseIdMappingFile(idMappingFile), parseProductDataFile(productDataFile)]

      // Add eBay ID mapping if file is provided
      if (ebayIdMappingFile) {
        parsePromises.push(parseEbayIdMappingFile(ebayIdMappingFile))
      }

      const results = await Promise.all(parsePromises)
      const [idMappings, productData, ebayIdMappings] = results as [
        ProductIdMapping[],
        ProductData[],
        EbayIdMapping[] | undefined,
      ]

      setProgress(30)

      // Create optimized lookup maps
      const idMap = new Map(idMappings.map((m) => [m.productNumber, { id: m.id, name: m.name }]))
      const ebayIdMap = ebayIdMappings
        ? new Map(ebayIdMappings.map((m) => [m.productId, { ebayId: m.ebayId, ruleId: m.ruleId }]))
        : null

      const converted: ConvertedData[] = []
      const ebayConverted: EbayData[] = []
      const skipped: SkippedProduct[] = []
      let ebayMappingErrors = 0
      const batchSize = 100 // Process in batches for better performance

      for (let i = 0; i < productData.length; i += batchSize) {
        const batch = productData.slice(i, i + batchSize)

        for (const product of batch) {
          const mappedData = idMap.get(product.productNumber)

          if (!mappedData) {
            skipped.push({
              productNumber: product.productNumber,
              reason: "Keine ID-Zuordnung gefunden",
              data: product,
            })
          } else {
            try {
              const originalGrossPrice = parseGermanNumber(product.grossPrice || "0")
              const originalNetPrice = calculateNetPrice(originalGrossPrice, taxRate)

              // Apply 3% markup for webshop prices
              const webshopNetPrice = originalNetPrice * (1 + webshopMarkup / 100)
              const webshopGrossPrice = originalGrossPrice * (1 + webshopMarkup / 100)

              // Use mapped name or fallback to default name or product number
              const productName = mappedData.name || (defaultName ? defaultName : product.productNumber)

              // Webshop CSV data with 3% markup
              converted.push({
                id: mappedData.id,
                "price.DEFAULT.net": formatNumber(webshopNetPrice),
                "price.DEFAULT.gross": formatNumber(webshopGrossPrice),
                productNumber: product.productNumber,
                stock: product.stock || "0",
                "tax.id": defaultTaxId,
                "translations.DEFAULT.name": productName,
              })

              // eBay CSV data with 15% markup (applied to original prices)
              const ebayNetPrice = originalNetPrice * (1 + ebayMarkup / 100)
              const ebayGrossPrice = originalGrossPrice * (1 + ebayMarkup / 100)

              // Use eBay ID mapping if available, otherwise leave empty
              let ebayId = ""
              let ruleId = defaultRuleId // Use default rule_id as fallback

              if (ebayIdMap) {
                const mappedEbayData = ebayIdMap.get(mappedData.id)
                if (mappedEbayData) {
                  ebayId = mappedEbayData.ebayId
                  ruleId = mappedEbayData.ruleId // Use mapped rule_id
                } else {
                  ebayMappingErrors++
                  console.warn(`No eBay ID mapping found for product ID: ${mappedData.id}`)
                }
              }

              ebayConverted.push({
                id: ebayId,
                product_id: mappedData.id,
                rule_id: ruleId,
                price_net: formatNumber(ebayNetPrice),
                price_gross: formatNumber(ebayGrossPrice),
                quantity_start: "1",
                quantity_end: "", // Leave empty as specified
              })
            } catch (err) {
              skipped.push({
                productNumber: product.productNumber,
                reason: "Fehler beim Verarbeiten der Preisdaten",
                data: product,
              })
            }
          }
        }

        // Update progress
        setProgress(30 + (i / productData.length) * 60)
      }

      const processingTime = Date.now() - processingStartTime.current

      setConvertedData(converted)
      setEbayData(ebayConverted)
      setSkippedProducts(skipped)
      setStats({
        totalProducts: productData.length,
        processedProducts: converted.length,
        skippedProducts: skipped.length,
        processingTime,
        ebayMappingErrors,
      })
      setStatus("complete")
      setProgress(100)

      // Log eBay mapping statistics
      if (ebayIdMappings) {
        console.log(`eBay ID Mapping Statistics:`)
        console.log(`- Total eBay mappings loaded: ${ebayIdMappings.length}`)
        console.log(`- Products with eBay IDs: ${ebayConverted.filter((item) => item.id).length}`)
        console.log(`- Products without eBay IDs: ${ebayMappingErrors}`)
        console.log(`- Custom rule IDs used: ${ebayIdMappings.filter((m) => m.ruleId !== defaultRuleId).length}`)
        console.log(`- Default rule ID used: ${ebayConverted.filter((item) => item.rule_id === defaultRuleId).length}`)
      }

      // Log price calculation details
      console.log(`Price Calculation Summary:`)
      console.log(`- Webshop markup applied: ${webshopMarkup}%`)
      console.log(`- eBay markup applied: ${ebayMarkup}%`)
      console.log(`- Tax rate used: ${taxRate}%`)
    } catch (err) {
      console.error("Processing error:", err)
      setError("Fehler beim Verarbeiten der Dateien")
      setStatus("error")
    }
  }, [
    idMappingFile,
    ebayIdMappingFile,
    productDataFile,
    parseIdMappingFile,
    parseEbayIdMappingFile,
    parseProductDataFile,
    parseGermanNumber,
    calculateNetPrice,
    formatNumber,
    taxRate,
    webshopMarkup,
    ebayMarkup,
    defaultTaxId,
    defaultName,
    defaultRuleId,
  ])

  // Optimized CSV generation with proper comma handling
  const generateCsvContent = useCallback((data: ConvertedData[]): string => {
    const headers = [
      "id",
      "price.DEFAULT.net",
      "price.DEFAULT.gross",
      "productNumber",
      "stock",
      "tax.id",
      "translations.DEFAULT.name",
    ]

    // Helper function to properly escape CSV values
    const escapeCsvValue = (value: string): string => {
      // If value contains comma, semicolon, newline, or double quote, wrap in quotes
      if (
        value.includes(",") ||
        value.includes(";") ||
        value.includes("\n") ||
        value.includes("\r") ||
        value.includes('"')
      ) {
        // Escape existing double quotes by doubling them
        const escapedValue = value.replace(/"/g, '""')
        return `"${escapedValue}"`
      }
      return value
    }

    const rows = data.map((row) =>
      headers
        .map((header) => {
          const value = row[header as keyof ConvertedData]
          const stringValue = String(value || "")

          // Apply proper CSV escaping to all fields, especially the name field
          return escapeCsvValue(stringValue)
        })
        .join(";"),
    )

    return [headers.join(";"), ...rows].join("\n")
  }, [])

  const generateEbayCsvContent = useCallback((data: EbayData[]): string => {
    const headers = ["id", "product_id", "rule_id", "price_net", "price_gross", "quantity_start", "quantity_end"]

    // Helper function to properly escape CSV values
    const escapeCsvValue = (value: string): string => {
      // If value contains comma, semicolon, newline, or double quote, wrap in quotes
      if (
        value.includes(",") ||
        value.includes(";") ||
        value.includes("\n") ||
        value.includes("\r") ||
        value.includes('"')
      ) {
        // Escape existing double quotes by doubling them
        const escapedValue = value.replace(/"/g, '""')
        return `"${escapedValue}"`
      }
      return value
    }

    const rows = data.map((row) =>
      headers
        .map((header) => {
          const value = row[header as keyof EbayData]
          const stringValue = String(value || "")

          // Apply proper CSV escaping to all fields
          return escapeCsvValue(stringValue)
        })
        .join(";"),
    )

    return [headers.join(";"), ...rows].join("\n")
  }, [])

  const downloadCsv = useCallback(() => {
    if (convertedData.length === 0) return

    const csvContent = generateCsvContent(convertedData)
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)

    link.setAttribute("href", url)
    link.setAttribute("download", "verarbeitete_produkte.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url) // Clean up memory
  }, [convertedData, generateCsvContent])

  const downloadSkippedCsv = useCallback(() => {
    if (skippedProducts.length === 0) return

    // Helper function to properly escape CSV values
    const escapeCsvValue = (value: string): string => {
      // If value contains comma, semicolon, newline, or double quote, wrap in quotes
      if (
        value.includes(",") ||
        value.includes(";") ||
        value.includes("\n") ||
        value.includes("\r") ||
        value.includes('"')
      ) {
        // Escape existing double quotes by doubling them
        const escapedValue = value.replace(/"/g, '""')
        return `"${escapedValue}"`
      }
      return value
    }

    const headers = ["productNumber", "reason", "originalData"]
    const csvContent = [
      headers.join(";"),
      ...skippedProducts.map((item) =>
        [
          escapeCsvValue(item.productNumber),
          escapeCsvValue(item.reason),
          escapeCsvValue(JSON.stringify(item.data)),
        ].join(";"),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)

    link.setAttribute("href", url)
    link.setAttribute("download", "uebersprungene_produkte.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url) // Clean up memory
  }, [skippedProducts])

  const downloadEbayCsv = useCallback(() => {
    if (ebayData.length === 0) return

    const csvContent = generateEbayCsvContent(ebayData)
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)

    link.setAttribute("href", url)
    link.setAttribute("download", "ebay_abgleich.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url) // Clean up memory
  }, [ebayData, generateEbayCsvContent])

  // Memoized computed values
  const canProcess = useMemo(
    () => idMappingFile && productDataFile && status !== "processing",
    [idMappingFile, productDataFile, status],
  )

  const hasResults = useMemo(
    () => convertedData.length > 0 || skippedProducts.length > 0 || ebayData.length > 0,
    [convertedData.length, skippedProducts.length, ebayData.length],
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Image
                  src="/logo.png"
                  alt="Bestandsabgleich Toolbox Logo"
                  width={48}
                  height={48}
                  className="rounded-lg"
                />
              </div>
              <div>
                <h1 className="font-unbounded font-semibold text-gray-900 text-xl">Motorencenter Importmanager</h1>
                <p className="text-gray-600 font-inter-tight mt-1">Optimierte Produktdaten-Verarbeitung</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* File Upload Section */}
        <Card className="border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 font-unbounded font-semibold text-2xl">
              <Upload className="h-7 w-7 text-blue-600" />
              Dateien hochladen
            </CardTitle>
            <CardDescription className="text-base font-inter-tight text-gray-600">
              Dateien per Drag &amp; Drop in den Feldern platzieren. eBay ID-Mapping ist optional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-3 gap-8">
              <div>
                <Label className="font-inter-tight font-semibold text-lg mb-4 block">
                  ID-Mapping CSV <span className="text-red-500">*</span>
                </Label>
                <FileUploadZone
                  file={idMappingFile}
                  onFileChange={setIdMappingFile}
                  accept=".csv"
                  title="ID-Mapping CSV hochladen"
                  description="Format: ID;ProductNumber;translations.DEFAULT.name"
                  icon={Upload}
                  color="blue"
                  disabled={status === "processing"}
                />
              </div>

              <div>
                <Label className="font-inter-tight font-semibold text-lg mb-4 block">
                  Produktdaten TXT <span className="text-red-500">*</span>
                </Label>
                <FileUploadZone
                  file={productDataFile}
                  onFileChange={setProductDataFile}
                  accept=".txt"
                  title="Produktdaten TXT hochladen"
                  description="Format: ProductNumber(Tab)Stock(Tab)GrossPrice"
                  icon={FileText}
                  color="purple"
                  disabled={status === "processing"}
                />
              </div>

              <div>
                <Label className="font-inter-tight font-semibold text-lg mb-4 block">
                  eBay ID-Mapping CSV <span className="text-gray-500">(Optional)</span>
                </Label>
                <FileUploadZone
                  file={ebayIdMappingFile}
                  onFileChange={setEbayIdMappingFile}
                  accept=".csv"
                  title="eBay ID-Mapping CSV hochladen"
                  description="Format: id;product_id;rule_id (oder id;product_id für Legacy)"
                  icon={LinkIcon}
                  color="orange"
                  disabled={status === "processing"}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings and Processing */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Settings */}
          <Card className="lg:col-span-2 border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 font-unbounded font-semibold text-xl">
                <div className="p-2 bg-gray-100 rounded-xl">
                  <Settings className="h-6 w-6 text-gray-600" />
                </div>
                Verarbeitungseinstellungen
              </CardTitle>
              <CardDescription className="text-base font-inter-tight text-gray-600 mt-2">
                Konfigurieren Sie die Parameter für die Datenverarbeitung
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Tax Rate */}
                <div className="space-y-3">
                  <Label
                    htmlFor="tax-rate"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Steuersatz (%)
                  </Label>
                  <div className="relative">
                    <Input
                      id="tax-rate"
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 pl-4 pr-12"
                      min="0"
                      max="100"
                      step="0.1"
                      disabled={status === "processing"}
                      placeholder="19.0"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-inter-tight text-sm font-medium">
                      %
                    </div>
                  </div>
                </div>

                {/* Webshop Markup */}
                <div className="space-y-3">
                  <Label
                    htmlFor="webshop-markup"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Webshop Aufschlag (%)
                  </Label>
                  <div className="relative">
                    <Input
                      id="webshop-markup"
                      type="number"
                      value={webshopMarkup}
                      onChange={(e) => setWebshopMarkup(Number(e.target.value))}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all duration-200 pl-4 pr-12"
                      min="0"
                      max="100"
                      step="0.1"
                      disabled={status === "processing"}
                      placeholder="3.0"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-inter-tight text-sm font-medium">
                      %
                    </div>
                  </div>
                </div>

                {/* eBay Markup */}
                <div className="space-y-3">
                  <Label
                    htmlFor="ebay-markup"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    eBay Aufschlag (%)
                  </Label>
                  <div className="relative">
                    <Input
                      id="ebay-markup"
                      type="number"
                      value={ebayMarkup}
                      onChange={(e) => setEbayMarkup(Number(e.target.value))}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all duration-200 pl-4 pr-12"
                      min="0"
                      max="100"
                      step="0.1"
                      disabled={status === "processing"}
                      placeholder="15.0"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-inter-tight text-sm font-medium">
                      %
                    </div>
                  </div>
                </div>

                {/* Tax ID */}
                <div className="space-y-3">
                  <Label
                    htmlFor="tax-id"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                    Standard Steuer-ID
                  </Label>
                  <div className="relative">
                    <Input
                      id="tax-id"
                      value={defaultTaxId}
                      onChange={(e) => setDefaultTaxId(e.target.value)}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all duration-200 pl-4 pr-4"
                      disabled={status === "processing"}
                      placeholder="Steuer-ID eingeben"
                    />
                  </div>
                </div>

                {/* Default Rule ID */}
                <div className="space-y-3">
                  <Label
                    htmlFor="rule-id"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                    Standard eBay Rule-ID
                  </Label>
                  <div className="relative">
                    <Input
                      id="rule-id"
                      value={defaultRuleId}
                      onChange={(e) => setDefaultRuleId(e.target.value)}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all duration-200 pl-4 pr-4"
                      disabled={status === "processing"}
                      placeholder="eBay Rule-ID eingeben"
                    />
                  </div>
                </div>

                {/* Default Name */}
                <div className="space-y-3">
                  <Label
                    htmlFor="default-name"
                    className="font-inter-tight font-semibold text-sm text-gray-700 flex items-center gap-2"
                  >
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    Fallback Produktname
                  </Label>
                  <div className="relative">
                    <Input
                      id="default-name"
                      value={defaultName}
                      onChange={(e) => setDefaultName(e.target.value)}
                      className="h-11 border-2 border-gray-200 rounded-xl font-inter-tight font-medium bg-white hover:border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all duration-200 pl-4 pr-4"
                      placeholder="Falls kein Name im Mapping vorhanden"
                      disabled={status === "processing"}
                    />
                  </div>
                </div>
              </div>

              {/* Settings Summary */}
              {status === "complete" && (
                <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <h4 className="font-inter-tight font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    Verwendete Einstellungen
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">Steuersatz</span>
                      <span className="font-inter-tight font-semibold text-gray-800">{taxRate}%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">Webshop</span>
                      <span className="font-inter-tight font-semibold text-green-600">+{webshopMarkup}%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">eBay</span>
                      <span className="font-inter-tight font-semibold text-purple-600">+{ebayMarkup}%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">Steuer-ID</span>
                      <span className="font-inter-tight font-semibold text-gray-800 truncate">
                        {defaultTaxId.slice(0, 8)}...
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">Rule-ID</span>
                      <span className="font-inter-tight font-semibold text-pink-600 truncate">
                        {defaultRuleId.slice(0, 8)}...
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-inter-tight text-gray-500">Fallback Name</span>
                      <span className="font-inter-tight font-semibold text-gray-800">
                        {defaultName || "Nicht gesetzt"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Processing Section */}
          <Card className="border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 font-unbounded font-semibold text-xl">
                <Play className="h-6 w-6 text-gray-600" />
                Daten verarbeiten
              </CardTitle>
              <CardDescription className="text-base font-inter-tight text-gray-600 mt-2">
                Starten Sie die Verarbeitung der hochgeladenen Dateien
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center">
                <Button
                  variant="default"
                  size="lg"
                  className="font-inter-tight font-medium"
                  onClick={processData}
                  disabled={!canProcess}
                >
                  Verarbeiten starten
                </Button>
              </div>
              {error && (
                <div className="mt-6">
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                </div>
              )}
              {status === "processing" && (
                <div className="mt-6">
                  <Progress value={progress} className="w-full" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        {hasResults && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Download Section */}
            <Card className="border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 font-unbounded font-semibold text-xl">
                  <Download className="h-6 w-6 text-blue-600" />
                  Downloads
                </CardTitle>
                <CardDescription className="text-base font-inter-tight text-gray-600">
                  Laden Sie die verarbeiteten Dateien herunter
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Primary Downloads */}
                  {convertedData.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-green-100 rounded-xl">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-inter-tight font-semibold text-lg text-green-800">
                            Erfolgreich verarbeitet
                          </h3>
                          <p className="font-inter-tight text-sm text-green-600">
                            {convertedData.length} Produkte bereit
                          </p>
                        </div>
                      </div>

                      <DownloadButton onClick={downloadCsv}>Webshop CSV herunterladen</DownloadButton>

                      {ebayData.length > 0 && (
                        <DownloadButton onClick={downloadEbayCsv}>eBay CSV herunterladen</DownloadButton>
                      )}
                    </div>
                  )}

                  {/* Error Downloads */}
                  {skippedProducts.length > 0 && (
                    <div className="space-y-4">
                      {convertedData.length > 0 && <div className="border-t border-gray-200 pt-4"></div>}

                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-orange-100 rounded-xl">
                          <AlertCircle className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="font-inter-tight font-semibold text-lg text-orange-800">Fehlerbericht</h3>
                          <p className="font-inter-tight text-sm text-orange-600">
                            {skippedProducts.length} Fehler gefunden
                          </p>
                        </div>
                      </div>

                      <DownloadButton onClick={downloadSkippedCsv} variant="outline">
                        Fehler CSV herunterladen
                      </DownloadButton>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Data Preview Section */}
            {/* Successful Processing Preview */}
            {convertedData.length > 0 && (
              <Card className="border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-between font-unbounded font-semibold text-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-xl">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                      Webshop Daten
                    </div>
                    <div className="bg-green-100 text-green-800 font-inter-tight px-3 py-1 rounded-full text-sm font-semibold">
                      {convertedData.length}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left font-inter-tight font-semibold py-2">ID</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Name</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Netto</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Brutto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {convertedData.slice(0, 5).map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-2 font-inter-tight text-blue-600 font-medium">{row.id.slice(0, 8)}...</td>
                            <td
                              className="py-2 font-inter-tight truncate max-w-[120px]"
                              title={row["translations.DEFAULT.name"]}
                            >
                              {row["translations.DEFAULT.name"]}
                            </td>
                            <td className="py-2 font-inter-tight">{row["price.DEFAULT.net"]}€</td>
                            <td className="py-2 font-inter-tight">{row["price.DEFAULT.gross"]}€</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {convertedData.length > 5 && (
                      <p className="text-sm text-gray-500 mt-2 font-inter-tight">
                        ... und {convertedData.length - 5} weitere
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* eBay Data Preview or Skipped Products Preview */}
            {ebayData.length > 0 ? (
              <Card className="border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-between font-unbounded font-semibold text-xl">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-xl">
                        <div className="h-6 w-6 text-purple-600 flex items-center justify-center font-bold text-xl">
                          🛒
                        </div>
                      </div>
                      eBay Daten
                    </div>
                    <div className="bg-purple-100 text-purple-800 font-inter-tight px-3 py-1 rounded-full text-sm font-semibold">
                      {ebayData.length}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto max-h-64">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left font-inter-tight font-semibold py-2">eBay ID</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Produkt ID</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Rule ID</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Netto</th>
                          <th className="text-left font-inter-tight font-semibold py-2">Brutto</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ebayData.slice(0, 5).map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-2 font-inter-tight text-purple-600 font-medium">
                              {row.id ? `${row.id.slice(0, 8)}...` : "Keine ID"}
                            </td>
                            <td className="py-2 font-inter-tight text-blue-600 font-medium">
                              {row.product_id.slice(0, 8)}...
                            </td>
                            <td className="py-2 font-inter-tight text-pink-600 font-medium">
                              {row.rule_id.slice(0, 8)}...
                            </td>
                            <td className="py-2 font-inter-tight">{row.price_net}€</td>
                            <td className="py-2 font-inter-tight">{row.price_gross}€</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {ebayData.length > 5 && (
                      <p className="text-sm text-gray-500 mt-2 font-inter-tight">
                        ... und {ebayData.length - 5} weitere
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              skippedProducts.length > 0 && (
                <Card className="border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between font-unbounded font-semibold text-xl">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-100 rounded-xl">
                          <AlertCircle className="h-6 w-6 text-orange-600" />
                        </div>
                        Fehler
                      </div>
                      <div className="bg-orange-100 text-orange-800 font-inter-tight px-3 py-1 rounded-full text-sm font-semibold">
                        {skippedProducts.length}
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left font-inter-tight font-semibold py-2">Produktnummer</th>
                            <th className="text-left font-inter-tight font-semibold py-2">Grund</th>
                          </tr>
                        </thead>
                        <tbody>
                          {skippedProducts.slice(0, 5).map((item, index) => (
                            <tr key={index} className="border-b">
                              <td className="py-2 font-inter-tight font-medium">{item.productNumber}</td>
                              <td
                                className="py-2 font-inter-tight text-orange-600 truncate max-w-[150px]"
                                title={item.reason}
                              >
                                {item.reason}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {skippedProducts.length > 5 && (
                        <p className="text-sm text-gray-500 mt-2 font-inter-tight">
                          ... und {skippedProducts.length - 5} weitere
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            )}
          </div>
        )}
      </div>
      {/* Copyright Footer */}
      <div className="mt-16 py-8 border-t border-gray-200 bg-white/50">
        <div className="text-center">
          <p className="text-sm text-gray-500 font-inter-tight">
            © Daniel Krieger 2025, Version 1.4.5
          </p>
        </div>
      </div>
    </div>
  )
}
