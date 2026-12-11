import { ProjectItem, SkillServiceItem } from '../types';

export function slugifyServiceTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function getServiceSlug(service: Pick<SkillServiceItem, 'slug' | 'title'>): string {
  if (service.slug && service.slug.trim()) {
    return slugifyServiceTitle(service.slug);
  }
  return slugifyServiceTitle(service.title);
}

export function getProjectSlug(project: Pick<ProjectItem, 'id' | 'title'>): string {
  const fromTitle = slugifyServiceTitle(project.title);
  return fromTitle || slugifyServiceTitle(project.id);
}
