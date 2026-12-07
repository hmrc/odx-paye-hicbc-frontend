import React, { ReactNode, useEffect, useState } from 'react';
import { Grid } from '@pega/cosmos-react-core';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { GBdate, isSingleEntity } from '../../../helpers/utils';
import StyledHmrcOdxGdsSummaryCardWrapper from './styles';
import { SummaryCard, VisuallyHidden } from 'hmrc-gds-react-components';

export default function HmrcOdxGdsSummaryCard(props) {
  const { children, NumCols, sectionHeader, getPConnect, useType } = props;

  const containerItemID = getPConnect().getContextName();
  const [pageReference, setPageReference] = useState('');
  const { t } = useTranslation();
  const nCols = parseInt(NumCols, 8);
  const [formElms, setFormElms] = useState<ReactNode[]>([]); // Initialize as an empty array of React Nodes
  let itemName = '';
  switch (useType) {
    case '1':
      itemName = t('GDS_INFO_ITEM_CHILD');
      break;
    case '2':
      itemName = t('GDS_INFO_ITEM_NATIONALITY');
      break;
    case '3':
      itemName = t('GDS_INFO_ITEM_COUNTRY');
      break;
    case '4':
      itemName = t('GDS_INFO_ITEM_NAME');
      break;
    case '5':
      itemName = t('GDS_INFO_ITEM_PARTNERSHIP');
      break;
    default:
      break;
  }
  useEffect(() => {
    const elms: string[] = [];
    let finalELms: string[] = [];
    const region = children[0] ? children[0].props.getPConnect() : null;
    setPageReference(region.getPageReference());
    if (region?.getChildren()) {
      region.getChildren().forEach(child => {
        child.getPConnect().setInheritedProp('readOnly', true);
        elms.push(child.getPConnect().getComponent());
        if (useType === 1) {
          finalELms = elms.slice(0, -1);
        } else {
          finalELms = elms.slice(0);
        }
      });
      setFormElms(finalELms);
    }
  }, [children[0]]);

  const [formattedValues, setFormattedValues] = useState([]);

  useEffect(() => {
    // Populate formattedValues array when formElms change
    const values = formElms.map(field => {
      let formattedValue = '';

      formattedValue =
        (field as any)?.props?.label === 'Date of birth' || (field as any)?.props?.label === 'Dyddiad geni' // TODO: Need to make more robust
          ? GBdate((field as any)?.props?.value)
          : (field as any)?.props?.value;

      return formattedValue;
    });

    setFormattedValues(values);
  }, [formElms]);

  const handleOnClick = (e, action: string) => {
    e.preventDefault();
    switch (action) {
      case t('GDS_ACTION_REMOVE'):
        getPConnect().setValue('.UserActions', 'Remove');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      case t('GDS_ACTION_CHANGE'):
        getPConnect().setValue('.UserActions', 'Amend');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      default:
        break;
    }
  };

  return (
    <StyledHmrcOdxGdsSummaryCardWrapper>
      {sectionHeader && <h2>{sectionHeader}</h2>}
      <Grid
        container={{
          cols: `repeat(${nCols}, minmax(0, 1fr))`,
          gap: 2
        }}
      >
        <SummaryCard.Root>
          <SummaryCard.Header>
            <SummaryCard.Title>{itemName}</SummaryCard.Title>
              {!isSingleEntity(pageReference, getPConnect) && (
                <SummaryCard.HeaderActionsList>
                  <SummaryCard.HeaderActionsListItem>
                    <SummaryCard.HeaderActionLink href='#' onClick={e => handleOnClick(e, t('GDS_ACTION_REMOVE'))}>
                    {t('GDS_ACTION_REMOVE')}
                    <VisuallyHidden> {itemName}</VisuallyHidden>
                    </SummaryCard.HeaderActionLink>
                  </SummaryCard.HeaderActionsListItem>
                  <SummaryCard.HeaderActionsListItem>
                    <SummaryCard.HeaderActionLink href='#' onClick={e => handleOnClick(e, t('GDS_ACTION_CHANGE'))}>
                    {t('GDS_ACTION_CHANGE')}
                    <VisuallyHidden> {itemName}</VisuallyHidden>
                    </SummaryCard.HeaderActionLink>
                  </SummaryCard.HeaderActionsListItem>
                </SummaryCard.HeaderActionsList>
              )}
              {isSingleEntity(pageReference, getPConnect) && (
                <SummaryCard.HeaderActions>
                  <SummaryCard.HeaderActionLink href='#' onClick={e => handleOnClick(e, t('GDS_ACTION_CHANGE'))}>
                  {t('GDS_ACTION_CHANGE')}
                  <VisuallyHidden> {itemName}</VisuallyHidden>
                  </SummaryCard.HeaderActionLink>
                </SummaryCard.HeaderActions>
              )}
          </SummaryCard.Header>
          <SummaryCard.Content>
              {formElms.map((field, index) => {
                return (
                  <SummaryCard.Row key={`${(field as any).props.label}-${index}`}>
                    <SummaryCard.Term>{(field as any).props.label}</SummaryCard.Term>
                    <SummaryCard.Value>{formattedValues[index]}</SummaryCard.Value>
                  </SummaryCard.Row>
                );
              })}
          </SummaryCard.Content>
        </SummaryCard.Root>
      </Grid>
    </StyledHmrcOdxGdsSummaryCardWrapper>
  );
}

HmrcOdxGdsSummaryCard.defaultProps = {
  NumCols: 1
};

HmrcOdxGdsSummaryCard.propTypes = {
  sectionHeader: PropTypes.string,
  getPConnect: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired,
  NumCols: PropTypes.number
};
