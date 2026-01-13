'use client'

import { useState, ChangeEvent, FormEvent } from 'react'
import Image from 'next/image'

interface CoinFormProps {
  onSubmit: (formData: CoinFormData) => Promise<void>
  isLoading?: boolean
}

export interface CoinFormData {
  name: string
  symbol: string
  description: string
  imageFile?: File
  imageUrl?: string
  telegramUsername: string
  initialBuy: string
}

export default function CoinForm({ onSubmit, isLoading = false }: CoinFormProps) {
  const [formData, setFormData] = useState<CoinFormData>({
    name: '',
    symbol: '',
    description: '',
    telegramUsername: '',
    initialBuy: '0.01',
  })
  const [imagePreview, setImagePreview] = useState<string>('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData((prev) => ({ ...prev, imageFile: file }))

      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) newErrors.name = 'Token name is required'
    if (!formData.symbol.trim()) newErrors.symbol = 'Symbol is required'
    if (formData.symbol.length > 10)
      newErrors.symbol = 'Symbol must be 10 characters or less'
    if (!formData.telegramUsername.trim())
      newErrors.telegramUsername = 'Telegram username is required'
    if (!formData.telegramUsername.match(/^@?[\w\d_]{5,}$/))
      newErrors.telegramUsername = 'Invalid Telegram username format'

    const initialBuy = parseFloat(formData.initialBuy)
    if (isNaN(initialBuy) || initialBuy <= 0)
      newErrors.initialBuy = 'Initial buy must be a positive number'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setSuccess(false)
      await onSubmit(formData)
      setSuccess(true)
      setFormData({
        name: '',
        symbol: '',
        description: '',
        telegramUsername: '',
        initialBuy: '0.01',
      })
      setImagePreview('')
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500 text-green-200 rounded-lg">
          ✅ Coin created successfully! Check your dashboard for details.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Token Name */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Token Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., My Awesome Token"
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none transition"
            disabled={isLoading}
          />
          {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* Symbol */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Symbol <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="symbol"
            value={formData.symbol}
            onChange={handleInputChange}
            placeholder="e.g., MAT"
            maxLength={10}
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none transition uppercase"
            disabled={isLoading}
          />
          {errors.symbol && (
            <p className="text-red-400 text-sm mt-1">{errors.symbol}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Tell us about your token..."
            rows={4}
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none transition"
            disabled={isLoading}
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Token Image
          </label>
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600"
                disabled={isLoading}
              />
            </div>
            {imagePreview && (
              <div className="w-24 h-24">
                <Image
                  src={imagePreview}
                  alt="Token preview"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Telegram Username */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Telegram Username <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="telegramUsername"
            value={formData.telegramUsername}
            onChange={handleInputChange}
            placeholder="e.g., @yourname"
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none transition"
            disabled={isLoading}
          />
          <p className="text-gray-400 text-sm mt-1">
            Fees from your token will be sent to this Telegram account
          </p>
          {errors.telegramUsername && (
            <p className="text-red-400 text-sm mt-1">{errors.telegramUsername}</p>
          )}
        </div>

        {/* Initial Buy */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Initial Buy (SOL)
          </label>
          <input
            type="number"
            name="initialBuy"
            value={formData.initialBuy}
            onChange={handleInputChange}
            step="0.001"
            min="0.001"
            className="w-full px-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none transition"
            disabled={isLoading}
          />
          <p className="text-gray-400 text-sm mt-1">
            Amount of SOL to buy at token creation
          </p>
          {errors.initialBuy && (
            <p className="text-red-400 text-sm mt-1">{errors.initialBuy}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition disabled:opacity-50 disabled:cursor-not-allowed text-lg"
        >
          {isLoading ? 'Creating token...' : 'Create Token'}
        </button>
      </form>
    </div>
  )
}
