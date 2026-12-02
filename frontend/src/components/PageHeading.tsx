import type { ReactNode } from 'react';

export function PageHeading(
  { title, description, aside }: { title: string; description?: string; aside?: ReactNode },
) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {aside}
    </div>
  );
}
