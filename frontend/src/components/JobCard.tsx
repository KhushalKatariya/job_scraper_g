import React from 'react';
import { MapPin, Building, ExternalLink, Calendar } from 'lucide-react';
import type { Job } from '../services/api';

interface JobCardProps {
  job: Job;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  // Utility function to format relative timestamps
  const formatTimeAgo = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 60) {
        return diffMins <= 1 ? 'Just now' : `${diffMins}m ago`;
      }
      if (diffHours < 24) {
        return `${diffHours}h ago`;
      }
      if (diffDays === 1) {
        return 'Yesterday';
      }
      return `${diffDays}d ago`;
    } catch {
      return 'Recently';
    }
  };

  // Maps popular keywords to standard colorful tailwind styles
  const getKeywordBadgeStyle = (keyword: string) => {
    const kw = keyword.toLowerCase();
    if (['python', 'django', 'flask'].includes(kw)) {
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    }
    if (['react', 'react native', 'nextjs'].includes(kw)) {
      return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
    }
    if (['typescript', 'javascript'].includes(kw)) {
      return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    }
    if (['golang', 'go', 'rust'].includes(kw)) {
      return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
    }
    if (['devops', 'kubernetes', 'docker', 'terraform', 'aws', 'gcp', 'azure'].includes(kw)) {
      return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    }
    if (['machine learning', 'deep learning', 'ai', 'artificial intelligence'].includes(kw)) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
    return 'bg-slate-500/10 text-slate-300 border-slate-500/20';
  };

  return (
    <div className="glassmorphism glassmorphism-hover rounded-2xl p-5 flex flex-col justify-between h-full relative overflow-hidden group">
      {/* Top Banner Accent */}
      <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div>
        {/* Header (Company & Location/Date) */}
        <div className="flex justify-between items-start gap-4 mb-3">
          <div className="flex items-center gap-2 text-slate-400">
            <Building className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="font-semibold text-sm truncate max-w-[140px] text-slate-300">
              {job.company?.name || 'Scraped Company'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded-full border border-white/5 whitespace-nowrap">
            <Calendar className="w-3 h-3 text-slate-600" />
            {formatTimeAgo(job.created_at)}
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-[17px] text-white leading-snug group-hover:text-indigo-300 transition-colors duration-300 mb-2.5 line-clamp-2">
          {job.title}
        </h3>

        {/* Location & Department */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-indigo-500/80 shrink-0" />
            <span>{job.location || 'Remote / Unspecified'}</span>
          </div>
          {job.department && (
            <div className="flex items-center gap-1.5 before:content-['•'] before:text-slate-600">
              <span className="text-indigo-400/90 bg-indigo-500/5 border border-indigo-500/10 px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold">
                {job.department}
              </span>
            </div>
          )}
        </div>

        {/* Description snippet */}
        {job.description && (
          <p className="text-slate-400 text-xs leading-relaxed mb-4 line-clamp-3">
            {job.description.replace(/\\n/g, ' ')}
          </p>
        )}
      </div>

      {/* Footer (Badges & CTA Button) */}
      <div className="mt-auto">
        {/* Keywords */}
        {job.detected_keywords && job.detected_keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4 max-h-[58px] overflow-hidden">
            {job.detected_keywords.map((kw, i) => (
              <span
                key={i}
                className={`text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-md border uppercase ${getKeywordBadgeStyle(
                  kw
                )}`}
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        {/* Action Button */}
        <a
          href={job.application_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 w-full bg-slate-900 border border-white/5 hover:border-indigo-500/30 text-slate-300 hover:text-indigo-300 hover:bg-indigo-500/5 py-2 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all duration-300"
        >
          View Original Posting
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
