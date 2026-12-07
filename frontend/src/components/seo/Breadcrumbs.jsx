import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

/**
 * Accessible Breadcrumb Navigation Component (matches BreadcrumbList JSON-LD)
 */
export const Breadcrumbs = ({ items = [], light = false }) => {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="text-xs">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.path}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronRight
                  className={`w-3.5 h-3.5 shrink-0 ${light ? 'text-slate-400' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
              )}
              {isLast ? (
                <span
                  aria-current="page"
                  className={`font-semibold ${light ? 'text-[#5EEAD4]' : 'text-[#0D7A7E]'}`}
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className={`inline-flex items-center gap-1 font-medium transition hover:underline ${
                    light ? 'text-slate-200 hover:text-white' : 'text-slate-600 hover:text-[#0F2C3D]'
                  }`}
                >
                  {idx === 0 && <Home className="w-3 h-3 shrink-0" aria-hidden="true" />}
                  <span>{item.name}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
