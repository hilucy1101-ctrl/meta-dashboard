import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AdCreative {
  id: string;
  ad_creative_body?: string;
  ad_creative_link_title?: string;
  ad_snapshot_url?: string;
  ad_delivery_start_time?: string;
  media_type?: string;
  page_name?: string;
}

interface Props {
  creative: AdCreative;
}

export default function CreativeCard({ creative }: Props) {
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      {creative.ad_snapshot_url && (
        <a href={creative.ad_snapshot_url} target="_blank" rel="noopener noreferrer">
          <img
            src={creative.ad_snapshot_url}
            alt="광고 크리에이티브"
            className="w-full h-44 object-cover bg-gray-100"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </a>
      )}
      <CardContent className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 truncate">{creative.page_name}</span>
          {creative.media_type && (
            <Badge variant="outline" className="text-xs shrink-0">{creative.media_type}</Badge>
          )}
        </div>
        {creative.ad_creative_link_title && (
          <p className="font-medium text-sm line-clamp-2">{creative.ad_creative_link_title}</p>
        )}
        {creative.ad_creative_body && (
          <p className="text-xs text-gray-600 line-clamp-3">{creative.ad_creative_body}</p>
        )}
        {creative.ad_delivery_start_time && (
          <p className="text-xs text-gray-400">
            게재 시작: {new Date(creative.ad_delivery_start_time).toLocaleDateString('ko-KR')}
          </p>
        )}
        {creative.ad_snapshot_url && (
          <a href={creative.ad_snapshot_url} target="_blank" rel="noopener noreferrer"
            className="block text-xs text-blue-500 hover:underline">
            원본 광고 보기 →
          </a>
        )}
      </CardContent>
    </Card>
  );
}
