
'use client'

import { useEffect, useState } from 'react'

type CandidateForm = {
  firstName: string;
  lastName: string;
  phone: string;
  location: string;
  about: string;
  licenseNumber: string;
  licenseState: string;
  licenseType: string;
  experienceYears: number;
  hourlyRate: number;
  commuteRadius: number;
}

const FormInfoBox = () => {
  const [form, setForm] = useState<CandidateForm>({
    firstName: '',
    lastName: '',
    phone: '',
    location: '',
    about: '',
    licenseNumber: '',
    licenseState: 'TX',
    licenseType: 'Electrician',
    experienceYears: 0,
    hourlyRate: 0,
    commuteRadius: 0,
  })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/candidates', { credentials: 'include' })
        if (!res.ok) return
        const json = await res.json()
        const c = json?.candidate || json
        if (!c) return
        setForm((prev) => ({
          ...prev,
          firstName: c.firstName || '',
          lastName: c.lastName || '',
          phone: c.phone || '',
          location: c.location || '',
          about: c.about || '',
          licenseNumber: c.licenseNumber || '',
          licenseState: c.licenseState || 'TX',
          licenseType: c.licenseType || 'Electrician',
          experienceYears: c.experienceYears || 0,
          hourlyRate: c.hourlyRate || 0,
          commuteRadius: typeof c.commuteRadius === 'number' ? c.commuteRadius : 0,
        }))
      } catch (e) { }
      finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const update = (k: keyof CandidateForm, v: any) => setForm((p) => ({ ...p, [k]: v }))

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error('Failed to save')
      setMessage('Saved!')
    } catch (e: any) {
      setMessage(e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center p-4">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading profile...</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSave} className="default-form">
      <div className="row">
        <div className="form-group col-lg-6 col-md-12">
          <label className="dark:text-white">First Name</label>
          <input type="text" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} required />
        </div>
        <div className="form-group col-lg-6 col-md-12">
          <label className="dark:text-white">Last Name</label>
          <input type="text" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} required />
        </div>
        <div className="form-group col-lg-6 col-md-12">
          <label className="dark:text-white">Phone</label>
          <input type="text" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
        </div>
        <div className="form-group col-lg-6 col-md-12">
          <label className="dark:text-white">Location</label>
          <input type="text" value={form.location} onChange={(e) => update('location', e.target.value)} />
        </div>
        <div className="form-group col-lg-12 col-md-12">
          <label className="dark:text-white">About</label>
          <textarea value={form.about} onChange={(e) => update('about', e.target.value)} rows={5} />
        </div>

        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">License Number</label>
          <input type="text" value={form.licenseNumber} onChange={(e) => update('licenseNumber', e.target.value)} />
        </div>
        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">License State</label>
          <select className="form-select" value={form.licenseState} onChange={(e) => update('licenseState', e.target.value)}>
            <option value="TX">TX</option>
            <option value="OK">OK</option>
            <option value="LA">LA</option>
            <option value="AR">AR</option>
            <option value="NM">NM</option>
          </select>
        </div>
        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">License Type</label>
          <select className="form-select" value={form.licenseType} onChange={(e) => update('licenseType', e.target.value)}>
            <option value="Electrician">Electrician</option>
            <option value="Plumber">Plumber</option>
            <option value="Welder">Welder</option>
            <option value="HVAC">HVAC</option>
            <option value="General Contractor">General Contractor</option>
          </select>
        </div>

        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">Years of Experience</label>
          <input type="number" value={form.experienceYears} onChange={(e) => update('experienceYears', parseInt(e.target.value) || 0)} />
        </div>
        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">Hourly Rate ($/hr)</label>
          <input type="number" step={0.5} value={form.hourlyRate} onChange={(e) => update('hourlyRate', parseFloat(e.target.value) || 0)} />
        </div>
        <div className="form-group col-lg-4 col-md-12">
          <label className="dark:text-white">Commute Radius (miles)</label>
          <input type="number" value={form.commuteRadius} onChange={(e) => update('commuteRadius', parseInt(e.target.value) || 0)} />
        </div>

        {message && (
          <div className="form-group col-lg-12 col-md-12">
            <div className="alert alert-info">{message}</div>
          </div>
        )}

        <div className="form-group col-lg-6 col-md-12">
          <button type="submit" className="theme-btn btn-style-one" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default FormInfoBox
