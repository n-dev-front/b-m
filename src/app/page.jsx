import React from 'react';

import Button from '@/ui/button/Button';
import Input from '@/ui/input/Input';

export default function Page() {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <Button size="large">Small</Button>
      <Button size="large">Normal</Button>
      <Button size="large">Large</Button>

      <Input size="sm" placeholder="Small input" />
      <Input size="sm" placeholder="Normal input" />
      <Input size="sm" placeholder="Large input" />

      {/* пример ссылки */}
      <Button as="a" href="https://bazar.kg">
        Go to Bazar
      </Button>
    </div>
  );
}
