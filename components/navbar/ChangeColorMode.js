import { Switch, useColorMode } from '@chakra-ui/react';

export default function ChangeColorMode() {
    const { toggleColorMode } = useColorMode();

    return (
        <>
            <Switch onChange={toggleColorMode} size="sm" />
        </>
    );
}
