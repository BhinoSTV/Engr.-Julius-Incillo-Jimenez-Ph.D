import { useEffect, useState } from 'react';
import { visitorCount } from '@/lib/visitors';

const VisitorCount = () => {
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    visitorCount.then(setTotal);
  }, []);

  if (total === null) return null;
  return (
    <p className="mt-2 text-sm text-muted-foreground">
      Visitors: <span className="font-semibold tabular-nums">{total.toLocaleString('en-US')}</span>
    </p>
  );
};

export default VisitorCount;
