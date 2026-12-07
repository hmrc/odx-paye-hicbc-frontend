import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { isSingleEntity } from '../../../helpers/utils';
import { SummaryList } from 'hmrc-gds-react-components';

export default function HmrcOdxGdsSummaryListRow(props) {
  const { children, getPConnect } = props;

  const pConn = getPConnect();
  const containerItemID = pConn.getContextName();
  const { t } = useTranslation();
  const [pageReference, setPageReference] = useState('');

  const [pageValues, setPageValues] = useState<any>({});
  useEffect(() => {
    const region = children[0] ? children[0].props.getPConnect() : null;
    setPageReference(region.getPageReference());
  }, [children[0]]);

  useEffect(() => {
    const readFromStore = () => {
      setPageValues(PCore.getStoreValue(pageReference, '', pConn.getContextName()));
    }
    return PCore.getStore().subscribe(readFromStore);
  }, [pageReference]);

  const handleOnClick = (event, action: string) => {
    event.preventDefault();
    switch (action) {
      case t('remove'):
        getPConnect().setValue('.UserActions', 'Remove');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      case t('change'):
        getPConnect().setValue('.UserActions', 'Amend');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      default:
        break;
    }
  };

  const hiddenText = pageValues?.SummaryListActionLinkHiddenText ?? pageValues.SummaryListValue;

  return (
    <SummaryList.Row>
      <SummaryList.Term className='govuk-!-font-weight-regular'>{pageValues?.SummaryListValue}</SummaryList.Term>
      {isSingleEntity(pageReference, getPConnect) ? (
        <SummaryList.Actions>
          <SummaryList.ActionLink href='#' onClick={e => handleOnClick(e, 'change')}>
          {t('GDS_ACTION_CHANGE')}
          <span className='govuk-visually-hidden'>{hiddenText}</span>
          </SummaryList.ActionLink>
        </SummaryList.Actions>
      ) : (
        <SummaryList.Actions>
          <SummaryList.ActionsList>
            <SummaryList.ActionsListItem>
              <SummaryList.ActionLink href='#' onClick={e => handleOnClick(e, 'remove')}>
              {t('GDS_ACTION_REMOVE')}
              <span className='govuk-visually-hidden'>{hiddenText}</span>
              </SummaryList.ActionLink>
            </SummaryList.ActionsListItem>
            <SummaryList.ActionsListItem>
              <SummaryList.ActionLink href='#' onClick={e => handleOnClick(e, 'change')}>
              {t('GDS_ACTION_CHANGE')}
              <span className='govuk-visually-hidden'>{hiddenText}</span>
              </SummaryList.ActionLink>
            </SummaryList.ActionsListItem>
          </SummaryList.ActionsList>
        </SummaryList.Actions>
      )}
    </SummaryList.Row>
  );
}

HmrcOdxGdsSummaryListRow.propTypes = {
  getPConnect: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired
};
