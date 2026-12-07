import { getComponentFromMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';

import { PConnProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import ConditionalWrapper from '../../../helpers/formatters/ConditionalWrapper';
import ScrollableTableRegion from '../../../helpers/ScrollableTableRegion';
import { SummaryList } from 'hmrc-gds-react-components';

// Can't use SimpleTableProps until getComponentConfig() and getFieldMetadata() are NOT private
interface SimpleTableProps extends PConnProps {
  // If any, enter additional props that only exist on this component
  multiRecordDisplayAs: string;
  allowTableEdit: boolean;
  contextClass: any;
  label: string;
  propertyLabel?: string;
  displayMode?: string;
  fieldMetadata?: any;
  hideLabel?: boolean;
  parameters?: any;
  isDataObject?: boolean;
  type?: string;
  ruleClass?: string;
  authorContext?: string;
  name?: string;
  configAlternateDesignSystem?: any;
}

export default function SimpleTable(props: SimpleTableProps) {
  // Get emitted components from map (so we can get any override that may exist)
  // const ListView = getComponentFromMap('ListView');
  const FieldGroupTemplate = getComponentFromMap('FieldGroupTemplate');
  const SimpleTableManual = getComponentFromMap('SimpleTableManual');

  const { getPConnect, multiRecordDisplayAs, allowTableEdit, configAlternateDesignSystem } = props;
  let { contextClass } = props;
  if (!contextClass) {
    // @ts-ignore - Property 'getComponentConfig' is private and only accessible within class 'C11nEnv'.
    let listName = getPConnect().getComponentConfig().referenceList;
    listName = PCore.getAnnotationUtils().getPropertyName(listName);
    // was... contextClass = getPConnect().getFieldMetadata(listName)?.pageClass;
    // @ts-ignore - Property 'getFieldMetadata' is private and only accessible within class 'C11nEnv'.
    const theFieldMetadata = getPConnect().getFieldMetadata(listName);
    if (theFieldMetadata) {
      contextClass = theFieldMetadata.pageClass;
    } else {
      contextClass = undefined;
    }
  }
  if (multiRecordDisplayAs === 'fieldGroup') {
    const fieldGroupProps = { ...props, contextClass };
    return (
      <div style={{ overflowX: 'auto' }}>
        <ConditionalWrapper
          condition={configAlternateDesignSystem?.IsSummaryList}
          childrenToWrap={<FieldGroupTemplate {...fieldGroupProps} />}
          wrapper={childrenToWrap => {
            return <SummaryList.Root>{childrenToWrap}</SummaryList.Root>;
          }}
        />
      </div>
    );
  }

  const simpleTableManualProps: any = { ...props, contextClass };

  if (allowTableEdit === false) {
    simpleTableManualProps.hideAddRow = true;
    simpleTableManualProps.hideDeleteRow = true;
    simpleTableManualProps.disableDragDrop = true;
  }
  return (
    <ScrollableTableRegion>
      <SimpleTableManual {...simpleTableManualProps} />
    </ScrollableTableRegion>
  );
}
