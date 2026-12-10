import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import { JourneyCategory, JourneyItem } from '../types/portfolio';
import {
  localizeJourneyCategory,
  localizeJourneyItem,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface JourneySectionProps {
  items: JourneyItem[];
  onOpenProject: (projectId: string) => void;
}

const CATEGORIES: Array<'All' | JourneyCategory> = [
  'All',
  'Practical Experience',
  'Learning Milestone',
  'Achievement',
  'New Technology',
  'Course',
  'Certification',
];

const CATEGORY_COLOR: Record<JourneyCategory, string> = {
  'Learning Milestone': '#9565E8',
  Course: '#38C9C3',
  Certification: '#62BDEB',
  'New Technology': '#111A32',
  'Practical Experience': '#9565E8',
  Achievement: '#38C9C3',
};

export const JourneySection: React.FC<JourneySectionProps> = ({
  items,
  onOpenProject,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].journey;
  const portfolioT = UI_COPY[lang].portfolio;

  const [selectedCategory, setSelectedCategory] = useState<'All' | JourneyCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleItems = useMemo(
    () =>
      items
        .filter((item) => !item.hidden)
        .map((raw) => ({
          raw,
          localized: localizeJourneyItem(raw, lang),
        })),
    [items, lang]
  );

  const availableCategories = useMemo(
    () =>
      CATEGORIES.filter(
        (cat) => cat === 'All' || visibleItems.some(({ raw }) => raw.category === cat)
      ),
    [visibleItems]
  );

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return visibleItems;
    return visibleItems.filter(({ raw }) => raw.category === selectedCategory);
  }, [visibleItems, selectedCategory]);

  return (
    <section
      id="journey"
      className="border-b border-[#111A32]/8 bg-[#F8F8FC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#111A32]/10">
          <div>
            <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#9565E8] to-[#38C9C3] mb-3" />
            <h2
              className="font-display text-2xl sm:text-[32px] font-semibold leading-snug tracking-tight text-[#111A32]"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h2>
          </div>

          {availableCategories.length > 2 && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label={t.title}
            >
              {availableCategories.map((category) => {
                const active = selectedCategory === category;
                const label =
                  category === 'All'
                    ? t.allCategories
                    : localizeJourneyCategory(category, lang);

                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#111A32] text-[#FFFFFF]'
                        : 'text-[#202B4A]/75 hover:text-[#111A32] hover:bg-[#F0EDFA]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#202B4A]/75">
            {t.emptyFilter}
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#111A32]/10">
            {filtered.map(({ raw, localized }) => {
              const isExpanded = expandedId === raw.id;
              const nodeColor = CATEGORY_COLOR[raw.category] ?? '#9565E8';
              const hasPeriod =
                localized.timeframe &&
                localized.timeframe.trim() !== '' &&
                !localized.timeframe.toLowerCase().includes('editable');
              const hasTakeaways = localized.keyTakeaways.length > 0;

              return (
                <article
                  key={raw.id}
                  className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
                >
                  {/* Start Rail: Timeframe, Category & Organization */}
                  <div className="md:col-span-4 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {hasPeriod && (
                        <span className="font-mono font-semibold text-[#111A32] tabular-nums">
                          {localized.timeframe}
                        </span>
                      )}
                      {hasPeriod && (
                        <span aria-hidden="true" className="text-[#111A32]/25">
                          ·
                        </span>
                      )}
                      <span
                        className="font-semibold"
                        style={{
                          color: nodeColor === '#111A32' ? '#202B4A' : nodeColor,
                        }}
                      >
                        {localizeJourneyCategory(raw.category, lang)}
                      </span>
                    </div>

                    <div className="text-xs sm:text-sm font-medium text-[#202B4A]/72">
                      {localized.organizationOrSource}
                    </div>
                  </div>

                  {/* End Column: Clear Milestone Title, Immediate Concise Story & Optional Details */}
                  <div className="md:col-span-8 space-y-2.5 max-w-3xl">
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#111A32] leading-snug">
                      {localized.title}
                    </h3>

                    {localized.description && (
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#202B4A]/82">
                        {localized.description}
                      </p>
                    )}

                    {(hasTakeaways || raw.linkedProjectId) && (
                      <div className="pt-1 flex flex-wrap items-center gap-5">
                        {hasTakeaways && (
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : raw.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#111A32] hover:text-[#9565E8] transition-colors"
                          >
                            <span>
                              {isExpanded ? portfolioT.hideDetails : portfolioT.expandDetails}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5 text-[#9565E8]" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-[#9565E8]" />
                            )}
                          </button>
                        )}

                        {raw.linkedProjectId && (
                          <button
                            type="button"
                            onClick={() => onOpenProject(raw.linkedProjectId!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9565E8] hover:text-[#111A32] transition-colors"
                          >
                            <span>{t.viewInPortfolio}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                          </button>
                        )}
                      </div>
                    )}

                    {isExpanded && hasTakeaways && (
                      <ul className="pt-2 space-y-1.5 border-t border-[#111A32]/8">
                        {localized.keyTakeaways.map((point, pIdx) => (
                          <li
                            key={pIdx}
                            className="text-xs sm:text-sm text-[#202B4A]/78 leading-relaxed"
                          >
                            — {point}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
