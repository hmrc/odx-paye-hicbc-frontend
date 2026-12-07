import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';

export default function AssignmentCard(props) {
  const { children, actionButtons, onButtonPress } = props;
  const ActionButtons = getComponentFromMap('ActionButtons');

  const [arMainButtons, setArMainButtons] = useState([]);
  const [arSecondaryButtons, setArSecondaryButtons] = useState([]);

  useEffect(() => {
    if (actionButtons) {
      setArMainButtons(actionButtons.main);
      setArSecondaryButtons(actionButtons.secondary);
    }
  }, [actionButtons]);

  function buttonPress(sAction, sType) {
    onButtonPress(sAction, sType);
  }

  return (
    <>
      {children}
      {ActionButtons && arMainButtons && arSecondaryButtons && (
        <ActionButtons arMainButtons={arMainButtons} arSecondaryButtons={arSecondaryButtons} onButtonPress={buttonPress}></ActionButtons>
      )}
    </>
  );
}

AssignmentCard.propTypes = {
  children: PropTypes.node.isRequired,

  itemKey: PropTypes.string,
  actionButtons: PropTypes.object,
  onButtonPress: PropTypes.func
  // buildName: PropTypes.string
};

AssignmentCard.defaultProps = {
  itemKey: null
  // buildName: null
};
