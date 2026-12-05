import React from 'react';

import { Container, Divider } from '@grasdouble/lufa_design-system';

export function SectionDivider() {
  return (
    <Container size="lg" aria-hidden="true" data-portfolio-divider="">
      <Divider emphasis="subtle" />
    </Container>
  );
}
