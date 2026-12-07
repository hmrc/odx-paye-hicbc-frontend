import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import AssignmentCard from './AssignmentCard';

const mockActionButtons = jest.fn(({ arMainButtons, onButtonPress }) => (
  <div>
    {arMainButtons.map(button => (
      <button key={button.actionID} onClick={() => onButtonPress(button.jsAction, 'primary')}>
        {button.name}
      </button>
    ))}
  </div>
));

jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  getComponentFromMap: () => mockActionButtons
}));

it('uses the registered ActionButtons alongside Pega-rendered children', () => {
  const onButtonPress = jest.fn();

  render(
    <AssignmentCard
      actionButtons={{
        main: [{ name: 'Accept and send', jsAction: 'finishAssignment', actionID: 'send' }],
        secondary: []
      }}
      onButtonPress={onButtonPress}
    >
      <span>Page content</span>
    </AssignmentCard>
  );

  expect(screen.getByText('Page content')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Accept and send' }));
  expect(mockActionButtons).toHaveBeenCalled();
  expect(onButtonPress).toHaveBeenCalledWith('finishAssignment', 'primary');
});
