import React, { useEffect, useState } from 'react';
import colorConfigs from '../../../configs/colorConfigs';
import { FaClock,FaRegCalendar } from 'react-icons/fa';
interface CheckboxProps {
  idCheckBox: number;
  label: string;
  checked: boolean;
  onChange: (index: number, checked: boolean) => void;
}

const Checkbox: React.FC<CheckboxProps> = ({idCheckBox, label, checked, onChange }) => {
  const [isChecked, setIsChecked] = useState<boolean>(checked);
  const [showComments, setShowComments] = useState<boolean>(false);

  const handleCheckboxChange = () => {
    const indice = parseInt(label)
    const newCheckedState = !isChecked;
    setIsChecked(newCheckedState);
    onChange(idCheckBox,newCheckedState);
  };


  return (
    <div>
      <label
        className="checkbox-container"
        style={{ display: 'flex', alignItems: 'center', marginRight: '32px' }}
      >
        <input
          type="checkbox"
          checked={isChecked}
          onChange={handleCheckboxChange}
          style={{
            backgroundColor: isChecked ? colorConfigs.primary : 'transparent',
            border: '1px solid ' + colorConfigs.primary,
            borderRadius: '3px',
          }}
        />
        <span style={{ color: colorConfigs.primary, marginLeft: '4px' }}>{label}</span>
      </label>
    </div>
  );
};


export default Checkbox;
