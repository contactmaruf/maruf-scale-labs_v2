import React from 'react';
import { useRouterNavigation } from '../context/RouterContext';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  contactService?: string;
}

export const Link: React.FC<LinkProps> = ({
  to,
  contactService,
  onClick,
  target,
  rel,
  children,
  ...rest
}) => {
  const { navigateToPath } = useRouterNavigation();
  const normalizedTo = to.startsWith('/') || /^https?:\/\//i.test(to) ? to : `/${to}`;
  const isExternal = /^https?:\/\//i.test(normalizedTo);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      isExternal ||
      target === '_blank' ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    e.preventDefault();
    navigateToPath(normalizedTo, contactService ? { contactService } : undefined);
  };

  return (
    <a
      href={normalizedTo}
      target={target}
      rel={target === '_blank' ? rel || 'noopener noreferrer' : rel}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </a>
  );
};
