import { Search, Filter, ArrowUpDown, LayoutGrid, List, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { slideTemplates } from '@/lib/templates';
import { cn } from '@/lib/utils';

export type SortOption = 'updated' | 'created' | 'title-asc' | 'title-desc';
export type ViewMode = 'grid' | 'list';

interface DashboardToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterTemplate: string | null;
  onFilterChange: (templateId: string | null) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  selectedCount: number;
  onClearSelection: () => void;
}

const sortLabels: Record<SortOption, string> = {
  'updated': 'Last Modified',
  'created': 'Date Created',
  'title-asc': 'Title A-Z',
  'title-desc': 'Title Z-A',
};

export const DashboardToolbar = ({
  searchQuery,
  onSearchChange,
  filterTemplate,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  selectedCount,
  onClearSelection,
}: DashboardToolbarProps) => {
  const selectedTemplate = filterTemplate 
    ? slideTemplates.find(t => t.id === filterTemplate) 
    : null;

  return (
    <div className="space-y-3 mb-6">
      {/* Search row */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search presentations..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-11"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            onClick={() => onSearchChange('')}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Filter, sort, view row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="w-4 h-4 mr-2" />
              {selectedTemplate ? selectedTemplate.name : 'All Templates'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange(null)}>
              All Templates
            </DropdownMenuItem>
            {slideTemplates.map(template => (
              <DropdownMenuItem 
                key={template.id} 
                onClick={() => onFilterChange(template.id)}
              >
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ background: template.preview }}
                />
                {template.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              {sortLabels[sortBy]}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {(Object.entries(sortLabels) as [SortOption, string][]).map(([key, label]) => (
              <DropdownMenuItem key={key} onClick={() => onSortChange(key)}>
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* View toggle - desktop only */}
        <div className="hidden sm:flex items-center gap-1 ml-auto border border-border rounded-lg p-0.5">
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-8 w-8 rounded-md",
              viewMode === 'grid' && "bg-muted"
            )}
            onClick={() => onViewModeChange('grid')}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "h-8 w-8 rounded-md",
              viewMode === 'list' && "bg-muted"
            )}
            onClick={() => onViewModeChange('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>

        {/* Selection indicator */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <span className="text-sm text-muted-foreground">
              {selectedCount} selected
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClearSelection}
              className="h-8"
            >
              Clear
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
