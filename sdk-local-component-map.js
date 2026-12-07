// Statically load all "local" components that aren't yet in the npm package

import FieldCheckbox from './src/components/override-sdk/field/Checkbox/';
import FieldTextInput from './src/components/override-sdk/field/TextInput/';
import FieldTextArea from './src/components/override-sdk/field/TextArea/';
import FieldDate from './src/components/override-sdk/field/Date/';
import CheckAnswers from './src/components/custom-sdk/template/CheckAnswers/';
import ChangeLink from './src/components/custom-sdk/field/ChangeLink/';
import { RadioButtonGroupWrapper } from 'hmrc-dxapi-components-package';
import TemplateDefaultForm from './src/components/override-sdk/template/DefaultForm/';
import InfraAssignmentCard from './src/components/override-sdk/infra/AssignmentCard/';
import InfraAssignment from './src/components/override-sdk/infra/Assignment/';
import InfraFlowContainer from './src/components/override-sdk/infra/FlowContainer/';
import FieldPhone from './src/components/override-sdk/field/Phone/';
import InfraView from './src/components/override-sdk/infra/View/';
import TemplateCaseView from './src/components/override-sdk/template/CaseView/';
import FieldDropdown from './src/components/override-sdk/field/Dropdown/';
import TemplateFieldGroupTemplate from './src/components/override-sdk/template/FieldGroupTemplate/';
import TemplateDetails from './src/components/override-sdk/template/Details/';
import InfraViewContainer from './src/components/override-sdk/infra/ViewContainer/';
import MimicASentence from './src/components/custom-sdk/template/MimicASentence/';
import HmrcOdxGdsInfoPanel from './src/components/custom-sdk/template/HMRC_ODX_GDSInfoPanel/';
import HmrcOdxGdsSummaryCard from './src/components/custom-sdk/template/HMRC_ODX_GDSSummaryCard/';
import HmrcOdxGdsSummaryListRow from './src/components/custom-sdk/template/HMRC_ODX_GDSSummaryListRow';
import HmrcOdxGdsButton from './src/components/custom-sdk/field/HMRC_ODX_GDSButton/';
import HmrcOdxComplexQuestionExplanation from './src/components/custom-sdk/field/HMRC_ODX_ComplexQuestionExplanation/';
import HmrcOdxGdsTaskListTemplate from './src/components/custom-sdk/template/HMRC_ODX_GDSTaskListTemplate/';
import AutoComplete from './src/components/override-sdk/field/AutoComplete/';
import HmrcOdxGdsTextPresentation from './src/components/custom-sdk/field/HMRC_ODX_GDSTextPresentation/';
import HmrcOdxGdsCheckAnswersPage from './src/components/custom-sdk/template/HMRC_ODX_GDSCheckAnswersPage/';
import HmrcOdxGoBackGoBack from './src/components/custom-sdk/field/HMRC_ODXGoBack_GoBack/';
import FieldGroup from './src/components/override-sdk/designSystemExtension/FieldGroup/';
import { SimpleTableManual } from 'hmrc-dxapi-components-package';
import SimpleTableOverride from './src/components/override-sdk/template/SimpleTable/';
import FieldGroupList from './src/components/override-sdk/designSystemExtension/FieldGroupList';
import HmrcOdxGdsAssignmentLink from './src/components/custom-sdk/field/HMRC_ODX_GDSAssignmentLink/';
import { ActionButtons, HmrcOdxExtendedDate, HmrcOdxButton, HmrcOdxActionButtonsPortal, HmrcOdxNavigationLink } from 'hmrc-dxapi-components-package';
import { DefaultFormContext, ReadOnlyDefaultFormContext } from './src/components/helpers/HMRCAppContext';
import useIsOnlyField from './src/components/helpers/hooks/QuestionDisplayHooks';
/* import end - DO NOT REMOVE */

// localSdkComponentMap is the JSON object where we'll store the components that are
// found locally. If not found here, we'll look in the Pega-provided component map

const localSdkComponentMap = {
  Checkbox: FieldCheckbox,
  TextInput: FieldTextInput,
  TextArea: FieldTextArea,
  Date: FieldDate,
  HMRC_ODX_CheckAnswers: CheckAnswers,
  HMRC_ODX_ChangeLink: ChangeLink,
  HMRC_ODX_MimicASentence: MimicASentence,
  HMRC_ODX_GDSAssignmentLink: HmrcOdxGdsAssignmentLink,
  RadioButtons: RadioButtonGroupWrapper({
    isOnlyFieldHook: useIsOnlyField,
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    defaultFormContext: DefaultFormContext
  }),
  DefaultForm: TemplateDefaultForm,
  Assignment: InfraAssignment,
  AssignmentCard: InfraAssignmentCard,
  ActionButtons,
  FlowContainer: InfraFlowContainer,
  HMRC_ODX_PhoneNumber: FieldPhone,
  View: InfraView,
  CaseView: TemplateCaseView,
  Dropdown: FieldDropdown,
  Group: TemplateFieldGroupTemplate,
  Details: TemplateDetails,
  ViewContainer: InfraViewContainer,
  HMRC_ODX_GDSInfoPanel: HmrcOdxGdsInfoPanel,
  HMRC_ODX_GDSSummaryCard: HmrcOdxGdsSummaryCard,
  HMRC_ODX_GDSSummaryListRow: HmrcOdxGdsSummaryListRow,
  HMRC_ODX_GDSButton: HmrcOdxGdsButton,
  HMRC_ODX_ComplexQuestionExplanation: HmrcOdxComplexQuestionExplanation,
  AutoComplete,
  HMRC_ODX_GDSTextPresentation: HmrcOdxGdsTextPresentation,
  HMRC_ODX_GDSTaskListTemplate: HmrcOdxGdsTaskListTemplate,
  HMRC_ODXGoBack_GoBack: HmrcOdxGoBackGoBack,
  HMRC_ODX_GDSCheckAnswersPage: HmrcOdxGdsCheckAnswersPage,
  FieldGroup,
  SimpleTable: SimpleTableOverride,
  SimpleTableManual,
  FieldGroupList,
  HMRC_ODX_ExtendedDate: HmrcOdxExtendedDate,
  HMRC_ODX_Button: HmrcOdxButton,
  HMRC_ODX_ActionButtonsPortal: HmrcOdxActionButtonsPortal,
  HMRC_ODX_NavigationLink: HmrcOdxNavigationLink

  /* map end - DO NOT REMOVE */
};

export default localSdkComponentMap;
