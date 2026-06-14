import { useNavigate } from 'react-router-dom';
import { HelpCircle, Image, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import type { Answer, Photo, TimelineEvent } from '@/types';
import { parseYear, type YearMatchResult } from '@/lib/yearMatcher';
import { cn } from '@/lib/utils';

interface RelatedContentSectionProps {
  title: string;
  icon: React.ReactNode;
  items: unknown[];
  emptyText: string;
  matchInfo: YearMatchResult;
  onViewAll: () => void;
  children: React.ReactNode;
}

function RelatedContentSection({
  title,
  icon,
  items,
  emptyText,
  matchInfo,
  onViewAll,
  children,
}: RelatedContentSectionProps) {
  const hasItems = items.length > 0;

  return (
    <div className="bg-cream-50 rounded-2xl p-5 border border-brown-100/50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="font-serif font-semibold text-brown-800">{title}</h4>
          <span className="px-2 py-0.5 bg-brown-100 text-brown-600 rounded-full text-xs font-medium">
            {items.length} 条
          </span>
        </div>
        {hasItems && (
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-brown-600 hover:text-brown-800 hover:bg-brown-100 rounded-lg transition-colors"
          >
            查看全部
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {matchInfo.isFuzzy && matchInfo.warning && (
        <div className="flex items-start gap-2 mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">{matchInfo.warning}</p>
        </div>
      )}

      {!matchInfo.matched && matchInfo.warning && (
        <div className="flex items-start gap-2 mb-3 p-3 bg-brown-50 border border-brown-200 rounded-xl">
          <AlertCircle className="w-4 h-4 text-brown-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-brown-500">{matchInfo.warning}</p>
        </div>
      )}

      {hasItems ? (
        <div className="space-y-3">{children}</div>
      ) : (
        <div className="text-center py-6">
          <p className="text-sm text-brown-400">{emptyText}</p>
        </div>
      )}
    </div>
  );
}

interface AnswerItemProps {
  answer: Answer;
  onClick: () => void;
}

function AnswerItem({ answer, onClick }: AnswerItemProps) {
  const yearParse = parseYear(answer.year);

  return (
    <div
      onClick={onClick}
      className="p-3 bg-white rounded-xl border border-brown-100 hover:border-brown-300 hover:shadow-sm transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h5 className="font-medium text-brown-800 text-sm mb-1 line-clamp-1 group-hover:text-brown-600 transition-colors">
            {answer.questionContent}
          </h5>
          <p className="text-xs text-brown-500 line-clamp-2">{answer.content}</p>
        </div>
        {answer.year && (
          <span
            className={cn(
              'flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium',
              yearParse.isFuzzy
                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                : 'bg-brown-100 text-brown-700'
            )}
          >
            {yearParse.displayText}
          </span>
        )}
      </div>
    </div>
  );
}

interface PhotoItemProps {
  photo: Photo;
  onClick: () => void;
}

function PhotoItem({ photo, onClick }: PhotoItemProps) {
  const yearParse = parseYear(photo.year);

  return (
    <div
      onClick={onClick}
      className="p-3 bg-white rounded-xl border border-brown-100 hover:border-brown-300 hover:shadow-sm transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-lg overflow-hidden bg-brown-50 flex-shrink-0">
          <img
            src={photo.dataUrl}
            alt={photo.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h5 className="font-medium text-brown-800 text-sm mb-1 line-clamp-1 group-hover:text-brown-600 transition-colors">
            {photo.title || '未命名照片'}
          </h5>
          {photo.story && (
            <p className="text-xs text-brown-500 line-clamp-1">{photo.story}</p>
          )}
        </div>
        {photo.year && (
          <span
            className={cn(
              'flex-shrink-0 px-2 py-0.5 rounded-full text text-sm font-medium',
              yearParse.isFuzzy
                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                : 'bg-brown-100 text-brown-700'
            )}
          >
            {yearParse.displayText}
          </span>
        )}
      </div>
    </div>
  );
}

interface TimelineEventItemProps {
  event: TimelineEvent;
  onClick: () => void;
}

function TimelineEventItem({ event, onClick }: TimelineEventItemProps) {
  const yearParse = parseYear(event.year);

  return (
    <div
      onClick={onClick}
      className="p-3 bg-white rounded-xl border border-brown-100 hover:border-brown-300 hover:shadow-sm transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h5 className="font-medium text-brown-800 text-sm mb-1 line-clamp-1 group-hover:text-brown-600 transition-colors">
            {event.title}
          </h5>
          {event.description && (
            <p className="text-xs text-brown-500 line-clamp-2">{event.description}</p>
          )}
        </div>
        <span
          className={cn(
            'flex-shrink-0 px-2 py-0.5 rounded-full text text-sm font-medium',
            yearParse.isFuzzy
              ? 'bg-amber-50 text-amber-600 border border-amber-200'
              : 'bg-brown-100 text-brown-700'
          )}
        >
          {yearParse.displayText}
        </span>
      </div>
    </div>
  );
}

interface RelatedAnswersProps {
  answers: Answer[];
  matchInfo: YearMatchResult;
  maxDisplay?: number;
}

export function RelatedAnswers({ answers, matchInfo, maxDisplay = 3 }: RelatedAnswersProps) {
  const navigate = useNavigate();
  const displayAnswers = answers.slice(0, maxDisplay);

  const handleViewAll = () => {
    navigate('/questions?highlightYear=' + encodeURIComponent(matchInfo.displayText));
  };

  const handleAnswerClick = (answer: Answer) => {
    navigate('/questions?highlightAnswer=' + answer.id);
  };

  return (
    <RelatedContentSection
      title="同年代回答"
      icon={<HelpCircle className="w-5 h-5 text-rust-500" />}
      items={answers}
      emptyText="暂无同年代的回答记录"
      matchInfo={matchInfo}
      onViewAll={handleViewAll}
    >
      {displayAnswers.map((answer) => (
        <AnswerItem
          key={answer.id}
          answer={answer}
          onClick={() => handleAnswerClick(answer)}
        />
      ))}
    </RelatedContentSection>
  );
}

interface RelatedPhotosProps {
  photos: Photo[];
  matchInfo: YearMatchResult;
  maxDisplay?: number;
}

export function RelatedPhotos({ photos, matchInfo, maxDisplay = 3 }: RelatedPhotosProps) {
  const navigate = useNavigate();
  const displayPhotos = photos.slice(0, maxDisplay);

  const handleViewAll = () => {
    navigate('/photos?highlightYear=' + encodeURIComponent(matchInfo.displayText));
  };

  const handlePhotoClick = (photo: Photo) => {
    navigate('/photos?highlightPhoto=' + photo.id);
  };

  return (
    <RelatedContentSection
      title="同年代照片"
      icon={<Image className="w-5 h-5 text-rose-500" />}
      items={photos}
      emptyText="暂无同年代的照片记录"
      matchInfo={matchInfo}
      onViewAll={handleViewAll}
    >
      {displayPhotos.map((photo) => (
        <PhotoItem
          key={photo.id}
          photo={photo}
          onClick={() => handlePhotoClick(photo)}
        />
      ))}
    </RelatedContentSection>
  );
}

interface RelatedTimelineEventsProps {
  events: TimelineEvent[];
  matchInfo: YearMatchResult;
  maxDisplay?: number;
}

export function RelatedTimelineEvents({
  events,
  matchInfo,
  maxDisplay = 3,
}: RelatedTimelineEventsProps) {
  const navigate = useNavigate();
  const displayEvents = events.slice(0, maxDisplay);

  const handleViewAll = () => {
    navigate('/timeline?highlightYear=' + encodeURIComponent(matchInfo.displayText));
  };

  const handleEventClick = (event: TimelineEvent) => {
    navigate('/timeline?highlightEvent=' + event.id);
  };

  return (
    <RelatedContentSection
      title="同年代事件"
      icon={<Clock className="w-5 h-5 text-brown-500" />}
      items={events}
      emptyText="暂无同年代的时间轴事件"
      matchInfo={matchInfo}
      onViewAll={handleViewAll}
    >
      {displayEvents.map((event) => (
        <TimelineEventItem
          key={event.id}
          event={event}
          onClick={() => handleEventClick(event)}
        />
      ))}
    </RelatedContentSection>
  );
}
