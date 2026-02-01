import { ProgressBar } from '@/components/feedback/Progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Evaluation } from '@/constants';
import { CalendarBlank, CaretRight, ChartBar, Clock, DotsThree } from '@phosphor-icons/react';

interface AdminEvaluationGridBodyProps {
    data: Evaluation[];
    onRowClick: (evaluationId: string) => void;
    onStatusClick?: (evaluationId: string) => void;
}

export const AdminEvaluationGridBody = ({ data, onRowClick, onStatusClick }: AdminEvaluationGridBodyProps) => {
    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <p>평가 데이터가 없습니다.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
            {data.map((evaluation) => (
                <EvaluationCard
                    key={evaluation.id}
                    evaluation={evaluation}
                    onClick={() => onRowClick(String(evaluation.id))}
                    onStatusClick={() => onStatusClick && onStatusClick(String(evaluation.id))}
                />
            ))}
        </div>
    );
};

interface EvaluationCardProps {
    evaluation: Evaluation;
    onClick: () => void;
    onStatusClick: () => void;
}

const EvaluationCard = ({ evaluation, onClick, onStatusClick }: EvaluationCardProps) => {
    // Evaluation type has progress field
    const progress = evaluation.progress || 0;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case '완료':
                return (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100">
                        완료됨
                    </Badge>
                );
            case '진행중':
                return (
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/10">
                        진행중
                    </Badge>
                );
            case '예정':
                return (
                    <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-100">
                        대기중
                    </Badge>
                );
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <Card
            className="group hover:shadow-md transition-all cursor-pointer border-slate-200 flex flex-col h-full"
            onClick={onClick}
        >
            <CardHeader className="p-4 pb-2 space-y-2">
                <div className="flex justify-between items-start">
                    <div className="space-y-1 overflow-hidden">
                        <div className="flex items-center gap-2">{getStatusBadge(evaluation.status)}</div>
                        <h3
                            className="font-semibold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors"
                            title={evaluation.name}
                        >
                            {evaluation.name}
                        </h3>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 -mr-2 text-slate-400 hover:text-slate-600 shrink-0"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <DotsThree weight="bold" className="w-5 h-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onClick();
                                }}
                            >
                                상세보기
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onStatusClick();
                                }}
                            >
                                상태 변경
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-4 flex-grow">
                <div className="space-y-2 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <CalendarBlank className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                            {evaluation.startDate} ~ {evaluation.endDate}
                        </span>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                            <ChartBar className="w-3.5 h-3.5" />
                            진행률
                        </span>
                        <span className="font-medium text-slate-700">{progress}%</span>
                    </div>
                    <ProgressBar progress={progress} size="sm" color="blue" />
                </div>
            </CardContent>
            <CardFooter className="p-4 pt-0 text-xs text-slate-400 border-t bg-slate-50/50 min-h-[40px] flex items-center justify-between">
                <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>최근 업데이트됨</span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-primary hover:text-primary/80 hover:bg-transparent font-medium"
                >
                    보기 <CaretRight className="w-3 h-3 ml-1" />
                </Button>
            </CardFooter>
        </Card>
    );
};
