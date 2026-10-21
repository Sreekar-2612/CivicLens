import { beforeEach, describe, expect, it, vi } from 'vitest'

const invoke = vi.hoisted(() => vi.fn())
const query = vi.hoisted(() => vi.fn())

vi.mock('../supabaseClient', () => ({
  isSupabaseConfigured: () => true,
  supabase: {
    functions: { invoke },
    from: query,
    storage: { from: () => ({ getPublicUrl: (path: string) => ({ data: { publicUrl: `https://storage.example/${path}` } }) }) },
  },
}))

import { dataRepository } from '../dataRepository'
import { SupabaseDataRepository, mapDbProjectToDomain, mapDbGrievanceToDomain } from '../supabaseRepository'

describe('configured Supabase data routes', () => {
  it('preserves stored issue coordinates without inventing a map position', () => {
    expect(mapDbGrievanceToDomain({ id: 'report-a', latitude: 0, longitude: 0 }).location).toEqual({ lat: 0, lng: 0 })
    expect(Number.isNaN(mapDbGrievanceToDomain({ id: 'old-report' }).location.lat)).toBe(true)
  })
  it('never substitutes a stock photo for a project without database evidence', () => {
    expect(mapDbProjectToDomain({ id: 'proj-0001' }).photoUrl).toBeUndefined()
    expect(mapDbProjectToDomain({ id: 'proj-0001', photo_url: 'projects/photo.jpg' }).photoUrl).toBe('https://storage.example/projects/photo.jpg')
    expect(mapDbProjectToDomain({ id: 'proj-0001', evidence_url: 'reports/evidence.jpg' }).photoUrl).toBe('https://storage.example/reports/evidence.jpg')
  })

  it('returns an empty project database without manufacturing projects', async () => {
    invoke.mockResolvedValue({ data: { success: true, projects: [] }, error: null })
    expect(await dataRepository.getProjects()).toEqual([])
  })

  beforeEach(() => {
    invoke.mockReset()
    query.mockReset()
  })

  it('returns live empty report and alert lists, never sample records', async () => {
    invoke.mockImplementation(async (name: string) => ({
      data: name === 'get-grievances'
        ? { success: true, grievances: [] }
        : { success: true, clashes: [] },
      error: null,
    }))
    expect(await dataRepository.getReports()).toEqual([])
    expect(await dataRepository.getAlerts()).toEqual([])
    expect(invoke).toHaveBeenCalledWith('get-grievances')
    expect(invoke).toHaveBeenCalledWith('get-clashes')
  })

  it('surfaces a failed grievance submission', async () => {
    invoke.mockResolvedValue({ data: { success: false, error: 'Denied' }, error: null })
    await expect(dataRepository.addReport({ title: 'A report' })).rejects.toThrow('Denied')
  })

  it('shows the server error for a non-2xx grievance response', async () => {
    const context = new Response(JSON.stringify({ error: 'Title must be at least 5 characters' }), { status: 400 })
    invoke.mockResolvedValue({ data: null, error: Object.assign(new Error('Edge Function returned a non-2xx status code'), { context }) })
    await expect(dataRepository.addReport({ title: 'Oops' })).rejects.toThrow('Title must be at least 5 characters')
    expect(context.bodyUsed).toBe(false)
    expect(query).not.toHaveBeenCalled()
  })

  it('preserves the SDK error when the server response is not JSON', async () => {
    invoke.mockResolvedValue({ data: null, error: Object.assign(new Error('Edge Function returned a non-2xx status code'), { context: new Response('Unavailable', { status: 503 }) }) })
    await expect(dataRepository.addReport({ title: 'A report' })).rejects.toThrow('Edge Function returned a non-2xx status code')
  })

  it('does not retry a rejected project update as a direct database write', async () => {
    invoke.mockResolvedValue({ data: { success: false, error: 'Access denied' }, error: null })
    const repo = new SupabaseDataRepository()
    repo.getProject = vi.fn().mockResolvedValue({
      id: 'proj-a', progressPercent: 0, status: 'planned',
      originalEndDate: '2026-12-31',
    })
    await expect(repo.updateProject('proj-a', { status: 'in_progress' })).rejects.toThrow('Access denied')
    expect(query).not.toHaveBeenCalled()
  })

  it('loads milestones for the requested project from the database', async () => {
    const order = vi.fn().mockResolvedValue({
      data: [{ id: '1', project_id: 'proj-a', title: 'Dig', target_date: '2026-10-01', status: 'pending' }],
      error: null,
    })
    const eq = vi.fn().mockReturnValue({ order })
    const select = vi.fn().mockReturnValue({ eq })
    query.mockReturnValue({ select })

    expect(await new SupabaseDataRepository().getMilestones('proj-a')).toEqual([{
      id: '1', projectId: 'proj-a', title: 'Dig', description: undefined,
      targetDate: '2026-10-01', completedDate: undefined, status: 'pending',
    }])
    expect(query).toHaveBeenCalledWith('milestones')
    expect(eq).toHaveBeenCalledWith('project_id', 'proj-a')
  })
})
