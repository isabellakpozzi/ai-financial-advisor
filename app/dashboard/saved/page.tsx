import { SavedSuggestions } from '@/components/dashboard/saved-suggestions'

export default function SavedPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Saved Suggestions</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          Your bookmarked financial tips and action items
        </p>
      </div>
      <SavedSuggestions />
    </div>
  )
}
