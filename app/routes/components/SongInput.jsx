
import { TextField } from '@shopify/polaris';
import { useState, useCallback } from 'react';

function SongInput({ value, onChange, name }) {
    const onInputChange = (value) => {
        onChange(value);
    }


    return (
        <TextField
            name={name}
            label="Song name"
            value={value}
            onChange={onInputChange}
            selectTextOnFocus
            autoComplete="off"
        />
    );
}

export default SongInput;