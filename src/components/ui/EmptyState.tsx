import React from 'react';
import { BookOpen, Calendar, HelpCircle, FileCode, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: 'feed' | 'event' | 'query' | 'project' | 'default';
  actionButton?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = 'default',
  actionButton
}) => {
  const renderIcon = () => {
    const iconClass = "w-12 h-12 text-violet-400 dark:text-violet-500 stroke-[1.5]";
    switch (icon) {
      case 'feed':
        return <BookOpen className={iconClass} />;
      case 'event':
        return <Calendar className={iconClass} />;
      case 'query':
        return <HelpCircle className={iconClass} />;
      case 'project':
        return <FileCode className={iconClass} />;
      default:
        return <Inbox className={iconClass} />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white/40 border border-gray-150 rounded-2xl dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-sm shadow-sm">
      <div className="p-4 bg-violet-50 dark:bg-violet-950/40 rounded-full mb-4">
        {renderIcon()}
      </div>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">{description}</p>
      {actionButton && <div className="mt-2">{actionButton}</div>}
    </div>
  );
};
