import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Shuffle, Filter, Heart, BookOpen, AlertCircle, X, Users, MapPin } from 'lucide-react';
import Layout from '@/components/Layout';
import QuestionCard from '@/components/QuestionCard';
import { RelatedTimelineEvents, RelatedPhotos } from '@/components/RelatedContent';
import { useStore } from '@/store/useStore';
import { getQuestionsByCategory, getRandomQuestion } from '@/data/questions';
import { categoryLabels, type QuestionCategory, type Answer } from '@/types';
import { cn } from '@/lib/utils';
import { findRelatedByYear, parseYear, yearsMatch } from '@/lib/yearMatcher';

const categories: (QuestionCategory | 'all')[] = [
  'all',
  'childhood',
  'work',
  'marriage',
  'migration',
  'festival',
  'life',
];

const categoryNames: Record<string, string> = {
  all: '全部',
  ...categoryLabels,
};

export default function Questions() {
  const { currentCategory, setCategory, answers, addAnswer, toggleFavorite, timelineEvents, photos } = useStore();
  const [showFavorites, setShowFavorites] = useState(false);
  const [randomQuestion, setRandomQuestion] = useState<null | {
    id: string;
    visible: boolean;
  }>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [viewingAnswer, setViewingAnswer] = useState<Answer | null>(null);
  const [highlightedAnswerId, setHighlightedAnswerId] = useState<string | null>(null);
  const [highlightYearText, setHighlightYearText] = useState<string | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const highlightAnswer = params.get('highlightAnswer');
    const highlightYear = params.get('highlightYear');

    if (highlightAnswer) {
      setHighlightedAnswerId(highlightAnswer);
      const answer = answers.find((a) => a.id === highlightAnswer);
      if (answer) {
        setViewingAnswer(answer);
        setShowDetailModal(true);
      }
    }

    if (highlightYear) {
      setHighlightYearText(decodeURIComponent(highlightYear));
    }

    if (highlightAnswer || highlightYear) {
      navigate('/questions', { replace: true });
    }
  }, [location.search, answers, navigate]);

  const relatedContent = useMemo(() => {
    if (!viewingAnswer) return null;

    const relatedEvents = findRelatedByYear(viewingAnswer.year, timelineEvents);
    const relatedPhotos = findRelatedByYear(viewingAnswer.year, photos);
    const yearParse = parseYear(viewingAnswer.year);

    return {
      events: relatedEvents,
      photos: relatedPhotos,
      yearParse,
    };
  }, [viewingAnswer, timelineEvents, photos]);

  const openViewDetailModal = (answer: Answer) => {
    setViewingAnswer(answer);
    setShowDetailModal(true);
  };

  const questions = useMemo(() => {
    return getQuestionsByCategory(currentCategory as QuestionCategory | 'all');
  }, [currentCategory]);

  const answerMap = useMemo(() => {
    const map = new Map<string, typeof answers[0]>();
    answers.forEach((a) => map.set(a.questionId, a));
    return map;
  }, [answers]);

  const displayQuestions = useMemo(() => {
    let filtered = questions;

    if (showFavorites) {
      filtered = filtered.filter((q) => {
        const a = answerMap.get(q.id);
        return a?.favorite;
      });
    }

    if (highlightYearText) {
      filtered = filtered.filter((q) => {
        const a = answerMap.get(q.id);
        if (!a) return false;
        const { matches } = yearsMatch(highlightYearText, a.year);
        return matches;
      });
    }

    return filtered;
  }, [questions, showFavorites, answerMap, highlightYearText]);

  const handleRandomQuestion = () => {
    const category = currentCategory === 'all' ? undefined : (currentCategory as QuestionCategory);
    const q = getRandomQuestion(category);
    setRandomQuestion({ id: q.id, visible: true });
  };

  const handleSaveAnswer = (questionId: string, questionContent: string, content: string, favorite: boolean, year?: string) => {
    const existing = answerMap.get(questionId);
    if (existing) {
      useStore.getState().updateAnswer(existing.id, { content, favorite, year });
    } else {
      addAnswer({ questionId, questionContent, content, favorite, year });
    }
  };

  return (
    <Layout title="回忆题库">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-brown-900 mb-3">
            回忆题库
          </h1>
          <p className="text-brown-500">
            选择一个主题，或随机抽取一个问题，开始今天的故事采集
          </p>
        </div>

        {highlightYearText && (
          <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-amber-50 border border-amber-200 rounded-xl max-w-md mx-auto">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            <div className="flex-1 text-sm text-amber-700">
              正在查看 <span className="font-semibold">{highlightYearText}</span> 相关的回答
            </div>
            <button
              onClick={() => setHighlightYearText(null)}
              className="px-3 py-1 text-xs bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors"
            >
              清除筛选
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-3 justify-center mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all duration-200',
                currentCategory === cat
                  ? 'bg-brown-600 text-white shadow-md'
                  : 'bg-white text-brown-600 border border-brown-200 hover:bg-brown-50'
              )}
            >
              {categoryNames[cat]}
            </button>
          ))}
        </div>

        <div className="flex justify-center gap-3 mb-10">
          <button
            onClick={handleRandomQuestion}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rust-500 to-rust-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-rust-600 hover:to-rust-700 transition-all"
          >
            <Shuffle className="w-4 h-4" />
            随机抽一题
          </button>
          <button
            onClick={() => setShowFavorites(!showFavorites)}
            className={cn(
              'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium border transition-all',
              showFavorites
                ? 'bg-rust-50 text-rust-600 border-rust-200'
                : 'bg-white text-brown-600 border-brown-200 hover:bg-brown-50'
            )}
          >
            <Heart className={cn('w-4 h-4', showFavorites && 'fill-rust-500')} />
            我的收藏
          </button>
        </div>

        {randomQuestion?.visible && (
          <div className="max-w-md mx-auto mb-10">
            <div className="relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-amber-400 text-white text-xs font-medium rounded-full z-10">
                ✨ 今日推荐
              </div>
              <QuestionCard
                question={
                  questions.find((q) => q.id === randomQuestion.id) || questions[0]
                }
                existingAnswer={answerMap.get(randomQuestion.id)}
                onSaveAnswer={(content, favorite, year) => {
                  const q = questions.find((q) => q.id === randomQuestion.id) || questions[0];
                  handleSaveAnswer(q.id, q.content, content, favorite, year);
                }}
                onToggleFavorite={() => {
                  const a = answerMap.get(randomQuestion.id);
                  if (a) toggleFavorite(a.id);
                }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-5 h-5 text-brown-400" />
          <span className="text-brown-500">
            共 <span className="font-semibold text-brown-700">{displayQuestions.length}</span>{' '}
            个问题
          </span>
        </div>

        {displayQuestions.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-brown-200 mx-auto mb-4" />
            <p className="text-brown-400">
              {highlightYearText
                ? '该年代暂无回答记录'
                : showFavorites
                ? '还没有收藏的问题'
                : '该分类下暂无问题'}
            </p>
            {highlightYearText && (
              <p className="text-brown-300 text-sm mt-2">试试清除筛选条件</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayQuestions.map((question, index) => {
              const existingAnswer = answerMap.get(question.id);
              const isHighlighted = highlightedAnswerId === existingAnswer?.id;
              return (
                <div
                  key={question.id}
                  className={cn(
                    'animate-slide-up',
                    isHighlighted && 'ring-4 ring-amber-300 rounded-3xl p-2 bg-amber-50/50 -m-2'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                  id={isHighlighted ? 'highlighted-answer' : undefined}
                >
                  <QuestionCard
                    question={question}
                    existingAnswer={existingAnswer}
                    onSaveAnswer={(content, favorite, year) =>
                      handleSaveAnswer(question.id, question.content, content, favorite, year)
                    }
                    onToggleFavorite={() => {
                      const a = answerMap.get(question.id);
                      if (a) toggleFavorite(a.id);
                    }}
                    onViewDetails={
                      existingAnswer
                        ? () => openViewDetailModal(existingAnswer)
                        : undefined
                    }
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showDetailModal && viewingAnswer && relatedContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-paper rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  {viewingAnswer.year && (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold font-serif',
                        relatedContent.yearParse.isFuzzy
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-brown-100 text-brown-700'
                      )}
                    >
                      {relatedContent.yearParse.displayText}
                    </span>
                  )}
                  {relatedContent.yearParse.isFuzzy && (
                    <span className="text-xs text-amber-500">近似年份</span>
                  )}
                  {viewingAnswer.favorite && (
                    <span className="px-2 py-0.5 bg-rust-50 text-rust-600 rounded-full text-xs font-medium">
                      已收藏
                    </span>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setHighlightedAnswerId(null);
                  }}
                  className="p-2 -mr-2 rounded-lg hover:bg-brown-100 text-brown-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {relatedContent.yearParse.isFuzzy && relatedContent.yearParse.warning && (
                <div className="flex items-start gap-2 mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700">{relatedContent.yearParse.warning}</p>
                </div>
              )}

              {!viewingAnswer.year && (
                <div className="flex items-start gap-2 mb-6 p-4 bg-brown-50 border border-brown-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-brown-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-brown-500">该回答未填写年份，无法按时间关联其他内容</p>
                </div>
              )}

              <div className="mb-6">
                <div className="p-4 bg-brown-50 rounded-xl mb-4">
                  <p className="text-sm text-brown-500 mb-2">问题</p>
                  <h2 className="font-serif text-xl font-semibold text-brown-800">
                    {viewingAnswer.questionContent}
                  </h2>
                </div>
                <h3 className="font-medium text-brown-700 mb-2">回答</h3>
                <p className="text-brown-600 leading-relaxed whitespace-pre-wrap">
                  {viewingAnswer.content}
                </p>
              </div>

              <div className="border-t border-brown-100 pt-6">
                <h3 className="font-serif text-lg font-semibold text-brown-800 mb-4">
                  同期关联内容
                </h3>
                <div className="space-y-4">
                  <RelatedTimelineEvents
                    events={relatedContent.events.items}
                    matchInfo={relatedContent.events.matchInfo}
                  />
                  <RelatedPhotos
                    photos={relatedContent.photos.items}
                    matchInfo={relatedContent.photos.matchInfo}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-6 mt-6 border-t border-brown-100">
                <button
                  onClick={() => {
                    setShowDetailModal(false);
                    setHighlightedAnswerId(null);
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-brown-200 text-brown-600 font-medium hover:bg-brown-50 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
