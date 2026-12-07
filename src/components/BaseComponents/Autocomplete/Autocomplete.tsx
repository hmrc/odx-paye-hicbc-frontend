import React, { useEffect } from 'react';
import { bool, func, object, string } from 'prop-types';

import HintTextComponent from '../../helpers/formatters/ParsedHtml';
import FieldSet from '../FormGroup/FieldSet';
import FormGroup from '../FormGroup/FormGroup';

function makeHintId(identifier) {
  return `${identifier}-hint`;
}

function makeInstructionId(identifier) {
  return `${identifier}-instruction`;
}

declare global {
  interface Window {
    openregisterLocationPicker: any;
  }
}

export default function AutoComplete(props) {
  const { optionList, instructionText, selectedValue, testId, hintText, helperText, errorText, id, fieldId, inputAttributes = {} } = props;
  const autocompleteId = id || fieldId;
  const resolvedHintText = hintText || helperText;
  const inputClasses = `govuk-input ${errorText ? 'govuk-input--error' : ''}`.trim();
  const describedBy = [
    resolvedHintText && makeHintId(autocompleteId),
    instructionText && makeInstructionId(autocompleteId),
    errorText && `${autocompleteId}-error`
  ]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    if (typeof window.openregisterLocationPicker === 'function' && sessionStorage.getItem('isAutocompleteRendered') !== 'true' && optionList.length) {
      sessionStorage.setItem('isAutocompleteRendered', 'true');
      window.openregisterLocationPicker({
        selectElement: document.getElementById(autocompleteId),
        defaultValue: ''
      });

      // Publish event so that errorSummary component can be updated with autocomplete field errors after rendering.
      PCore.getPubSubUtils().publish('autoCompleteFieldPresent', { error: errorText });
    }
  }, [optionList]);
  const arrOptions =
    optionList.length &&
    optionList.map(option => {
      let selected = { selected: false };
      if (selectedValue === option.key) selected = { selected: true };
      return (
        <option key={option.key} value={option.value} {...selected}>
          {option.value}
        </option>
      );
    });

  const getDefaultValue = () => optionList.find(item => item.key === selectedValue)?.value || '';

  return (
    <FormGroup {...props}>
      {resolvedHintText && (
        <div id={makeHintId(autocompleteId)} className='govuk-hint'>
          <HintTextComponent htmlString={resolvedHintText} />
        </div>
      )}
      {instructionText && (
        <div id={makeInstructionId(autocompleteId)} className='govuk-body'>
          <HintTextComponent htmlString={instructionText} />
        </div>
      )}
      {arrOptions && arrOptions.length > 0 ? (
        <select
          className={inputClasses}
          id={autocompleteId}
          name={autocompleteId}
          value={getDefaultValue()}
          data-test-id={testId}
          aria-describedby={describedBy || undefined}
          {...inputAttributes}
        >
          <option value='' disabled selected>
            {' '}
          </option>
          {arrOptions}
        </select>
      ) : (
        // eslint-disable-next-line react/jsx-no-useless-fragment
        <></>
      )}
    </FormGroup>
  );
}

AutoComplete.propTypes = {
  ...FieldSet.propTypes,
  optionList: { key: string, value: string },
  label: string,
  instructionText: string,
  helperText: string,
  hintText: string,
  onChange: func,
  selectedValue: string,
  testId: string,
  name: string,
  labelIsHeading: bool,
  fieldId: string,
  id: string,
  inputAttributes: object
};
