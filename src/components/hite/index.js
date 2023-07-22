import Aside from './aside/index.js';
import Badge from './badge/index.js';
import Button from './button/index.js';
import ButtonGroup from './button-group/index.js';
import Container from './container/index.js';
import Dialog from './dialog/index.js';
import Footer from './footer/index.js';
import Form from './form/index.js';
import FormItem from './form-item/index.js';
import Header from './header/index.js';
import Input from './input/index.js';
import Main from './main/index.js';
import Menu from './menu/index.js';
import Submenu from './submenu/index.js';
import Scrollbar from './scrollbar/index.js';
import MenuItem from './menu-item/index.js';
import MenuItemGroup from './menu-item-group/index.js';
import Tooltip from './tooltip/index.js';
import Enum from './enum/index.js';
import Select from './select/index.js';
import StaticTable from './static-table/index.js';
import MainTable from './main-table/index.js';

import Tree from './tree/index.js';
import Radio from './radio/index.js';
import RadioButton from './radio-button/index.js';
import RadioGroup from './radio-group/index.js';
import Collapse from './collapse/index.js';
import CollapseItem from './collapse-item/index.js';
import Link from './link/index.js';
import RadioGroupEnum from './radio-group-enum/index.js';
import Checkbox from './checkbox/index.js';
import CheckboxGroup from './checkbox-group/index.js';
import Row from './row/index.js';
import Col from './col/index.js';
import Switch from './switch/index.js';
import OrgNav from './org-nav/index.js';
import OrgInput from './org-input/index.js';
import MulClearInput from './mul-clear-input/index.js';
import PermissionButton from './permission-button/index.js';
import filterPanel from './filter-panel/index.js';
import Popover from './popover/index.js';
import Beeper from './beeper/index.js';
import Ip from './ip/index.js';
import Icon from './icon/index.js';
import Attachment from './attachment/index.js';

const components = [
  Container,
  Header,
  Aside,
  Badge,
  Button,
  ButtonGroup,
  Dialog,
  Form,
  FormItem,
  Input,
  Main,
  Footer,
  Menu,
  Submenu,
  Scrollbar,
  MenuItem,
  MenuItemGroup,
  Tooltip,
  Enum,
  Select,
  StaticTable,
  Tree,
  Radio,
  RadioButton,
  RadioGroup,
  Collapse,
  CollapseItem,
  Link,
  MainTable,
  RadioGroupEnum,
  Checkbox,
  CheckboxGroup,
  Row,
  Col,
  Switch,
  OrgNav,
  OrgInput,
  MulClearInput,
  PermissionButton,
  filterPanel,
  Popover,
  Beeper,
  Ip,
  Icon,
  Attachment,
]

const install = function(Vue) {
  components.forEach(component => {
    Vue.component(component.name, component);
  });
}

if (typeof window !== 'undefined' && window.Vue) {
  install(window.Vue);
}

export default {
  install,
  Container,
  Header,
  Aside,
  Badge,
  Button,
  ButtonGroup,
  Dialog,
  Form,
  FormItem,
  Input,
  Main,
  Footer,
  Menu,
  Submenu,
  Scrollbar,
  MenuItem,
  MenuItemGroup,
  Tooltip,
  Enum,
  Select,
  StaticTable,
  Tree,
  Radio,
  RadioButton,
  RadioGroup,
  Collapse,
  CollapseItem,
  Link,
  MainTable,
  RadioGroupEnum,
  Checkbox,
  CheckboxGroup,
  Row,
  Col,
  Switch,
  OrgNav,
  OrgInput,
  MulClearInput,
  PermissionButton,
  filterPanel,
  Popover,
  Ip,
  Icon,
  Attachment,
}
