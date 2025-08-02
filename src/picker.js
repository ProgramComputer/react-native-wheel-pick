import React, { Component } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
// import { ColorPropType, ViewPropTypes as RNViewPropTypes, } from 'deprecated-react-native-prop-types'
import PropTypes from 'prop-types';
import WheelCurvedPicker from './WheelCurvedPicker';


const CYCLE_SIZE = 100;

// const ViewPropTypes = RNViewPropTypes || View.propTypes;
const PickerItem = WheelCurvedPicker.Item;

const styles = StyleSheet.create({
  picker: {
    backgroundColor: '#d3d3d3',
    height: 220,
  },
});


export default class Picker extends Component {
  static propTypes = {
    // textColor: ColorPropType,
    textSize: PropTypes.number,
    // itemStyle: ViewPropTypes.style,
    onValueChange: PropTypes.func.isRequired,
    pickerData: PropTypes.array.isRequired,
    // style: ViewPropTypes.style,
    selectedValue: PropTypes.any,
  };

  static defaultProps = {
    textColor: '#333',
    textSize: 26,
    itemStyle: null,
    // onValueChange: () => {}, // Require
    // pickerData: [''], // Require
    style: {},
    selectedValue: '',
  };



  getInitialSelectedValue() {
    const { selectedValue, isCyclic } = this.props;
    if (Platform.OS === 'ios' && isCyclic) {
      const MID_DUP = Math.floor(CYCLE_SIZE / 2);
      return `${selectedValue}::${MID_DUP}`;
    }
    return selectedValue;
  }

  state = {
    selectedValue: this.getInitialSelectedValue(),
  };

  handleChange = (selectedValue) => {
    let baseValue = selectedValue;
    if (Platform.OS === 'ios' && this.props.isCyclic && typeof selectedValue === 'string' && selectedValue.includes('::')) {
      baseValue = selectedValue.split('::')[0];
    }
    this.setState({ selectedValue });
    this.props.onValueChange(baseValue);
  };

  componentDidUpdate(prevProps) {
    if (prevProps.selectedValue !== this.props.selectedValue) {

      let dupIndex = Math.floor(CYCLE_SIZE / 2);
      if (Platform.OS === 'ios' && this.props.isCyclic && typeof this.state.selectedValue === 'string' && this.state.selectedValue.includes('::')) {
        const parts = this.state.selectedValue.split('::');
        dupIndex = parseInt(parts[1], 10);
      }
      const newInternal = (Platform.OS === 'ios' && this.props.isCyclic)
        ? `${this.props.selectedValue}::${dupIndex}`
        : this.props.selectedValue;
      this.setState({ selectedValue: newInternal });
    }
  }

  validateDeprecateProps = (oldProp = 'curtain', newProp = '') => {
    if(this.props){
      if(typeof this.props[oldProp] !== 'undefined'){
        this.props[oldProp] = undefined;

        if(newProp === ''){
          console.warn(`react-native-wheel-pick : "${oldProp}" Prop was deprecated. Please remove it for improve native performance.`)
        } else {
          console.warn(`react-native-wheel-pick : "${oldProp}" Prop was deprecated. Please use "${newProp}" instead.`)
        }
      }
    }
  }

  render() {
    const { pickerData, style, isCyclic, ...props } = this.props;

    let effectivePickerData;
    if (Platform.OS === 'ios' && isCyclic) {
      effectivePickerData = [];
      for (let dup = 0; dup < CYCLE_SIZE; dup++) {
        effectivePickerData.push(...pickerData.map((val) => `${val}::${dup}`));
      }
    } else {
      effectivePickerData = pickerData;
    }

    if(Platform.OS === 'android'){
      //checkDeprecatedProp
      this.validateDeprecateProps('atmospheric');
      this.validateDeprecateProps('curved');
      this.validateDeprecateProps('visibleItemCount');
      this.validateDeprecateProps('itemSpace');
      this.validateDeprecateProps('curtain', 'isShowSelectBackground');
      this.validateDeprecateProps('curtainColor', 'selectBackgroundColor');

      this.validateDeprecateProps('indicator', 'isShowSelectLine');
      this.validateDeprecateProps('indicatorColor', 'selectLineColor');
      this.validateDeprecateProps('indicatorSize', 'selectLineSize');
    }

    const propsForWeb = { ...props }

    if(Platform.OS === 'web'){
      propsForWeb.textcolor = propsForWeb.textColor
      propsForWeb.textsize = propsForWeb.textSize

      propsForWeb.selecttextcolor = propsForWeb.selectTextColor
      propsForWeb.isshowselectbackground = propsForWeb.isShowSelectBackground.toString()
      propsForWeb.selectbackgroundcolor = propsForWeb.selectBackgroundColor
      propsForWeb.isshowselectline = propsForWeb.isShowSelectLine.toString()
      propsForWeb.selectlinecolor = propsForWeb.selectLineColor
      propsForWeb.selectlinesize = propsForWeb.selectLineSize

      delete propsForWeb.textColor
      delete propsForWeb.textSize

      delete propsForWeb.selectTextColor
      delete propsForWeb.isShowSelectBackground
      delete propsForWeb.selectBackgroundColor
      delete propsForWeb.isShowSelectLine
      delete propsForWeb.selectLineColor
      delete propsForWeb.selectLineSize
    }

    return (
      <WheelCurvedPicker
        {...(Platform.OS === 'web' ? propsForWeb : props)}
        {...(Platform.OS === 'android' ? { isCyclic } : {})}
        style={[styles.picker, style]}
        selectedValue={this.state.selectedValue}
        onValueChange={this.handleChange}
      >
        {effectivePickerData.map((data, index) => {
          const baseLabel = (typeof data === 'string' && data.includes('::')) ? data.split('::')[0] : data.label ?? data.toString();
          const valueProp = (typeof data === 'string') ? data : data.value;
          return (
            <PickerItem
              key={index}
              value={valueProp}
              label={baseLabel.toString()}
              color={(Platform.OS === 'web' ? propsForWeb.textcolor : props.textColor)}
            />
          );
        })}
      </WheelCurvedPicker>
    );
  }

  getValue() {
    const val = this.state.selectedValue;
    if (Platform.OS === 'ios' && this.props.isCyclic && typeof val === 'string' && val.includes('::')) {
      return val.split('::')[0];
    }
    return val;
  }
}
